"use client";

import { useLocale } from "next-intl";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Lock, FileText, HelpCircle } from "lucide-react";

export default function TerminosPage() {
  const locale = useLocale();
  const isEn = locale === "en";

  return (
    <div className="min-h-screen bg-bg-primary py-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent-mint/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-cyan/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10 space-y-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-text-secondary hover:text-accent-mint text-sm font-semibold uppercase tracking-wider group transition-colors"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          {isEn ? "Back to Home" : "Volver al Inicio"}
        </Link>

        <div className="text-center">
          <h1 className="text-4xl font-extrabold font-mono text-text-primary glow-text-mint uppercase tracking-wider mb-2">
            {isEn ? "Terms, Conditions & Privacy" : "Términos, Condiciones y Privacidad"}
          </h1>
          <p className="text-text-secondary text-sm font-mono uppercase tracking-widest">
            TechnoFix Solutions &bull; {isEn ? "Mexican Law Compliant (LFPDPPP)" : "Conforme a las Leyes Mexicanas (LFPDPPP)"}
          </p>
        </div>

        <div className="bg-bg-secondary/60 backdrop-blur-xl border border-border-neon/40 rounded-3xl p-8 shadow-neon-mint space-y-8 text-text-primary leading-relaxed">
          {/* AVISO DE PRIVACIDAD / PRIVACY NOTICE */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold font-mono text-accent-mint flex items-center gap-2 border-b border-border-subtle pb-2">
              <ShieldCheck size={22} />
              1. {isEn ? "Privacy Notice (Aviso de Privacidad)" : "Aviso de Privacidad Integral"}
            </h2>
            
            {isEn ? (
              <div className="space-y-3 text-sm text-text-secondary">
                <p>
                  In compliance with the <strong>Federal Law on Protection of Personal Data Held by Private Parties (Ley Federal de Protección de Datos Personales en Posesión de los Particulares - LFPDPPP)</strong> of the United Mexican States, TechnoFix Solutions makes this Privacy Notice available to you.
                </p>
                <p>
                  <strong>Responsible Entity:</strong> TechnoFix Solutions is responsible for collecting, treating, and protecting your personal data.
                </p>
                <p>
                  <strong>Purpose of Data Collection:</strong> The personal information we collect (including full name, phone number, physical address, and email) is used strictly to:
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Provide technical support and consulting services (remote and on-site).</li>
                  <li>Process orders, appointments, and payments.</li>
                  <li>Send service updates and promotional offers (if authorized).</li>
                  <li>Issue invoices and technical receipts.</li>
                </ul>
                <p>
                  <strong>ARCO Rights:</strong> You have the right to Access, Rectify, Cancel, or Oppose the treatment of your personal data. To exercise your ARCO rights, you can send an email request to our support department.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-text-secondary">
                <p>
                  En cumplimiento con la <strong>Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP)</strong> de los Estados Unidos Mexicanos, TechnoFix Solutions pone a su disposición el presente Aviso de Privacidad.
                </p>
                <p>
                  <strong>Responsable del Tratamiento:</strong> TechnoFix Solutions es el responsable de la recolección, uso, almacenamiento y protección de sus datos personales.
                </p>
                <p>
                  <strong>Finalidades del Tratamiento:</strong> La información personal que recopilamos (incluyendo nombre completo, número telefónico, dirección de domicilio y correo electrónico) es utilizada estrictamente para:
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Prestar los servicios contratados de soporte técnico y consultoría (tanto remoto como a domicilio).</li>
                  <li>Gestionar pedidos, agendar citas y procesar pagos.</li>
                  <li>Notificar actualizaciones de servicio y ofertas promocionales (si es autorizado).</li>
                  <li>Emitir facturas y recibos técnicos de compra.</li>
                </ul>
                <p>
                  <strong>Derechos ARCO:</strong> Usted cuenta con el derecho de Acceder, Rectificar, Cancelar u Oponerse al tratamiento de sus datos personales. Para ejercer cualquiera de sus derechos ARCO, puede enviar una solicitud por escrito a nuestro correo de contacto oficial.
                </p>
              </div>
            )}
          </section>

          {/* TERMINOS Y CONDICIONES DE SERVICIO / TERMS OF SERVICE */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold font-mono text-accent-cyan flex items-center gap-2 border-b border-border-subtle pb-2">
              <FileText size={22} />
              2. {isEn ? "Terms of Service" : "Términos y Condiciones de Servicio"}
            </h2>
            
            {isEn ? (
              <div className="space-y-3 text-sm text-text-secondary">
                <p>
                  <strong>Service Commitment:</strong> TechnoFix Solutions provides specialized technical support services. The execution of remote support requires the installation of TeamViewer by the client. Local services are subject to geographic availability (Villahermosa, Tabasco).
                </p>
                <p>
                  <strong>Payment & Prepayments:</strong> All scheduled appointments require a prepayment of at least 50% of the total amount to cover purchasing parts and securing the service.
                </p>
                <p>
                  <strong>User Warranties:</strong> TechnoFix Solutions warrants its labor for 30 days starting from the delivery of the service ticket. Hardware pieces carry their own manufacturer warranty.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-text-secondary">
                <p>
                  <strong>Compromiso del Servicio:</strong> TechnoFix Solutions brinda servicios de soporte técnico especializado. La ejecución de soporte remoto requiere que el cliente instale la herramienta oficial TeamViewer. Los servicios a domicilio están limitados a la cobertura geográfica especificada (Villahermosa, Tabasco).
                </p>
                <p>
                  <strong>Pagos y Anticipos:</strong> Toda cita agendada requiere de un anticipo mínimo del 50% del total cotizado para asegurar el espacio de atención y la adquisición de materiales necesarios.
                </p>
                <p>
                  <strong>Garantía de Servicio:</strong> TechnoFix Solutions ofrece una garantía de 30 días naturales en mano de obra a partir de la emisión del ticket de servicio. Los componentes de hardware cuentan con la garantía directa del fabricante.
                </p>
              </div>
            )}
          </section>

          {/* SEGURIDAD Y ENCRIPTACION / SECURITY */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold font-mono text-accent-magenta flex items-center gap-2 border-b border-border-subtle pb-2">
              <Lock size={22} />
              3. {isEn ? "Data Security" : "Seguridad de la Información"}
            </h2>
            
            {isEn ? (
              <p className="text-sm text-text-secondary">
                We implement database-level security protocols (Row Level Security - RLS) and industry-standard SSL encryption. Your credentials and profiles are securely stored using Supabase database managers, ensuring that no unauthorized personnel can access your private data.
              </p>
            ) : (
              <p className="text-sm text-text-secondary">
                Implementamos protocolos avanzados de seguridad a nivel de base de datos (Row Level Security - RLS) y encriptación SSL estándar de la industria. Tus credenciales y perfil están resguardados bajo los gestores de base de datos de Supabase, garantizando que ningún agente externo no autorizado pueda acceder a tu información privada.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
