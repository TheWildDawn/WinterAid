import { CheckCircle2, ClipboardList, MapPin, Package, Truck } from 'lucide-react';

const STEPS = [
  { icon: Package, step: '1', title: 'Collection & Intake', desc: 'Verified collection centres log incoming blankets, coats, thermals, and winter kits into central inventory.' },
  { icon: ClipboardList, step: '2', title: 'Shelter Requests & Allocation', desc: 'Shelters submit supply requests. Collection centres allocate full or partial quantities based on available stock.' },
  { icon: Truck, step: '3', title: 'Bulk Dispatch & Receipt', desc: 'Shipments are dispatched to shelters, where shelter coordinators confirm bulk receipts and report any missing or damaged units.' },
  { icon: MapPin, step: '4', title: 'Last-Mile Delivery', desc: 'Volunteers claim nearby tasks within their remaining carrying capacity and submit a delivery photo with location evidence and timestamp. Unlike shelter-confirmed bulk receipts, last-mile volunteer deliveries are reviewed and confirmed separately by the shelter.' },
  { icon: CheckCircle2, step: '5', title: 'Verification & Oversight', desc: 'Super Admins review organisation onboarding documents, investigate discrepancies, and audit flagged proofs.' },
];

export default function HowItWorks() {
  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '48px 24px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 style={{ fontSize: '36px', fontWeight: 800, color: 'var(--primary)', marginBottom: '10px' }}>
          How WinterAid Works
        </h1>
        <p style={{ fontSize: '16px', color: 'var(--text-secondary)' }}>
          Five coordinated stages from donation intake to verified delivery.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {STEPS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.step}
              className="card"
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '16px',
                padding: '20px 24px',
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--primary-soft)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '17px', marginBottom: '4px' }}>
                  Step {item.step}: {item.title}
                </h3>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {item.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}