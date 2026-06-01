import { useState } from 'react';
import axios from 'axios';
import QRCode from 'qrcode';
 
interface Props { token: string; onClose: () => void; }
 
export function MedicalID({ token, onClose }: Props) {
  const [form, setForm] = useState({
    blood_group: '', emergency_name: '',
    emergency_phone: '', allergies: '', medications: ''
  });
  const [qrUrl, setQrUrl] = useState('');
  const [saved, setSaved] = useState(false);
 
  async function save() {
    await axios.post('http://localhost:3000/api/auth/medical',
      {
        ...form,
        allergies: form.allergies.split(',').map(s => s.trim()).filter(Boolean),
        medications: form.medications.split(',').map(s => s.trim()).filter(Boolean)
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setSaved(true);
    const qrData = JSON.stringify({
      blood: form.blood_group,
      allergies: form.allergies,
      meds: form.medications,
      emergency: form.emergency_name,
      phone: form.emergency_phone
    });
    const url = await QRCode.toDataURL(qrData, { width: 220, margin: 2 });
    setQrUrl(url);
  }
 
  const fields = [
    { key: 'blood_group', label: 'Blood Group', placeholder: 'e.g. A+, O-, B+' },
    { key: 'emergency_name', label: 'Emergency Contact Name', placeholder: 'Parent / Spouse name' },
    { key: 'emergency_phone', label: 'Emergency Contact Phone', placeholder: '+91 98765 43210' },
    { key: 'allergies', label: 'Allergies (comma separated)', placeholder: 'penicillin, peanuts' },
    { key: 'medications', label: 'Medications (comma separated)', placeholder: 'aspirin, metformin' },
  ];
 
  return (
    <div className="fixed inset-0 bg-black/60 flex items-end z-[2000]">
      <div className="bg-white rounded-t-3xl w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-bold">🏥 Medical ID</h2>
          <button onClick={onClose} className="text-gray-400 text-2xl">✕</button>
        </div>
        <div className="space-y-3">
          {fields.map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-gray-500 mb-1">{label}</label>
              <input placeholder={placeholder} value={(form as any)[key]}
                onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                className="w-full border rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-400" />
            </div>
          ))}
        </div>
        <button onClick={save}
          className="mt-5 w-full bg-blue-600 text-white py-3 rounded-xl font-bold">
          Save & Generate QR Code
        </button>
        {saved && qrUrl && (
          <div className="mt-5 text-center">
            <p className="text-green-600 font-semibold mb-3">✅ Saved! Show this QR to first responders:</p>
            <img src={qrUrl} alt="Medical QR Code" className="mx-auto rounded-2xl shadow-lg" />
            <p className="text-xs text-gray-400 mt-2">Contains: blood group, allergies, emergency contact</p>
          </div>
        )}
      </div>
    </div>
  );
}
