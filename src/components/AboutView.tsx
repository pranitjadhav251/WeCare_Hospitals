import { motion } from 'motion/react';
import { LEADERSHIP } from '../data';
import { ViewType } from '../types';

interface AboutViewProps {
  onNavigate: (view: ViewType) => void;
}

export default function AboutView({ onNavigate }: AboutViewProps) {
  return (
    <div className="py-12">
      {/* Hero / Legacy Section */}
      <section className="relative px-6 max-w-7xl mx-auto overflow-hidden mb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-block px-4 py-1 rounded-full bg-surface-container text-primary font-bold text-xs mb-6">
              Our Legacy
            </span>
            <h1 className="text-3xl md:text-5xl font-extrabold text-on-background mb-6 leading-tight">
              Committed to Your <span className="text-primary">Wellbeing</span> Since 1995.
            </h1>
            <p className="text-base md:text-lg text-on-surface-variant mb-10 max-w-xl leading-relaxed">
              For nearly three decades, WeCare Hospitals has been at the forefront of clinical innovation and compassionate patient care. We believe that true healing begins with empathy and clinical excellence.
            </p>
            
            {/* Stats */}
            <div className="flex gap-6 items-center flex-wrap">
              <div className="flex flex-col">
                <span className="text-3xl font-bold text-primary">28+</span>
                <span className="text-xs text-outline font-semibold">Years of Care</span>
              </div>
              <div className="w-px h-12 bg-outline-variant hidden sm:block"></div>
              <div className="flex flex-col">
                <span className="text-3xl font-bold text-primary">500k+</span>
                <span className="text-xs text-outline font-semibold">Lives Touched</span>
              </div>
              <div className="w-px h-12 bg-outline-variant hidden sm:block"></div>
              <div className="flex flex-col">
                <span className="text-3xl font-bold text-primary">50+</span>
                <span className="text-xs text-outline font-semibold">Specialties</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-square rounded-3xl overflow-hidden shadow-xl bg-surface-container-high">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDDv5HojeFEH6pgw9MQ6BsW1oIPEgsKZ-vRYMick5DW_oyBTn1WAcpwP0ft5yZIo65WUPVysSyPeGqVVjmy28Y_uL1L7J5cdNrRHRqn7iaGzmP5rnSy4tErXpdI7zqubjpZ2y3SK_jJtNcUvj0AK_URMoi_XUlZyflUjHKBCtzTas4HkdwdJMTEPxd89TTeBOsaUTU_2Je6-UvO5YQu-RftpVDOExSx3Xj0G51wZiO7g4KfJ7357skd_TmyfliI4JQiui7hFcGbt8s"
                alt="Hospital modern lobby interior"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            
            <div className="absolute -bottom-6 -left-6 glass-card p-6 rounded-2xl shadow-lg max-w-xs hidden md:block">
              <div className="flex gap-4 items-center">
                <div className="bg-secondary-container p-2.5 rounded-lg text-on-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-xl">verified</span>
                </div>
                <p className="text-xs font-bold text-on-surface leading-tight">
                  Accredited by Global Health Joint Commission Standards
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="bg-surface-container-low py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-on-background mb-3">
              Driven by Purpose
            </h2>
            <p className="text-sm text-on-surface-variant">
              Defining the future of global healthcare through advanced innovation and warm hearts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Mission */}
            <div className="bg-surface-container-lowest p-8 md:p-10 rounded-3xl shadow-xs border border-outline-variant/30 hover:shadow-md transition-shadow">
              <div className="w-16 h-16 bg-primary-container/10 text-primary-container rounded-2xl flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-3xl">favorite</span>
              </div>
              <h3 className="text-xl font-bold mb-4 text-on-background">Our Mission</h3>
              <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
                To provide accessible, high-quality healthcare that seamlessly combines advanced clinical technology with a deeply human, empathetic touch, ensuring every patient feels fully seen, heard, and cared for.
              </p>
              <div className="h-4 bg-gradient-to-r from-primary to-primary-container rounded-full opacity-60"></div>
            </div>

            {/* Vision */}
            <div className="bg-surface-container-lowest p-8 md:p-10 rounded-3xl shadow-xs border border-outline-variant/30 hover:shadow-md transition-shadow">
              <div className="w-16 h-16 bg-secondary-container/20 text-secondary rounded-2xl flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-3xl">visibility</span>
              </div>
              <h3 className="text-xl font-bold mb-4 text-on-background">Our Vision</h3>
              <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
                To become the world's most trusted healthcare partner, setting the ultimate global benchmark for clinical excellence, patient-centric safety, and digital health innovation across all therapeutic domains.
              </p>
              <div className="h-4 bg-gradient-to-r from-secondary to-secondary-container rounded-full opacity-60"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Excellence & Awards Section */}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-12 items-center">
          <div className="w-full lg:w-1/3">
            <h2 className="text-2xl md:text-3xl font-bold text-on-background mb-4">
              Our Excellence
            </h2>
            <p className="text-sm text-on-surface-variant leading-relaxed mb-8">
              Our unwavering commitment to care quality is validated by major international health certifications and multiple industry awards.
            </p>
            <div className="flex gap-4">
              <div className="p-3 bg-white rounded-xl border border-outline-variant/50 shadow-xs w-24 h-24 flex flex-col items-center justify-center text-center">
                <span className="material-symbols-outlined text-primary mb-1 text-2xl">workspace_premium</span>
                <span className="text-[10px] font-bold text-on-surface">JCI Accredited</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-outline-variant/50 shadow-xs w-24 h-24 flex flex-col items-center justify-center text-center">
                <span className="material-symbols-outlined text-primary mb-1 text-2xl">verified</span>
                <span className="text-[10px] font-bold text-on-surface">NABH Silver</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-outline-variant/50 shadow-xs w-24 h-24 flex flex-col items-center justify-center text-center">
                <span className="material-symbols-outlined text-primary mb-1 text-2xl">military_tech</span>
                <span className="text-[10px] font-bold text-on-surface">ISO 9001</span>
              </div>
            </div>
          </div>

          <div className="w-full lg:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-6 bg-surface-container-high rounded-2xl flex gap-4">
              <span className="material-symbols-outlined text-primary text-[40px] shrink-0">award_star</span>
              <div>
                <h4 className="font-bold text-sm text-primary mb-1">Best Multi-Specialty Hospital</h4>
                <p className="text-xs text-on-surface-variant">Global Health Awards 2022, 2023</p>
              </div>
            </div>

            <div className="p-6 bg-surface-container-high rounded-2xl flex gap-4">
              <span className="material-symbols-outlined text-primary text-[40px] shrink-0">shield_spark</span>
              <div>
                <h4 className="font-bold text-sm text-primary mb-1">Excellence in Patient Safety</h4>
                <p className="text-xs text-on-surface-variant">Medical Council Certification 2021</p>
              </div>
            </div>

            <div className="p-6 bg-surface-container-high rounded-2xl flex gap-4">
              <span className="material-symbols-outlined text-primary text-[40px] shrink-0">animation</span>
              <div>
                <h4 className="font-bold text-sm text-primary mb-1">Innovation in Cardiology</h4>
                <p className="text-xs text-on-surface-variant">TechHealth Summit 2023</p>
              </div>
            </div>

            <div className="p-6 bg-surface-container-high rounded-2xl flex gap-4">
              <span className="material-symbols-outlined text-primary text-[40px] shrink-0">groups</span>
              <div>
                <h4 className="font-bold text-sm text-primary mb-1">Best Healthcare Workforce</h4>
                <p className="text-xs text-on-surface-variant">Hiring Excellence Awards 2024</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Leadership Section */}
      <section className="py-20 px-6 bg-on-background text-white rounded-3xl max-w-7xl mx-auto overflow-hidden relative">
        <div className="absolute top-0 right-0 opacity-5 pointer-events-none">
          <span className="material-symbols-outlined text-[300px]">local_hospital</span>
        </div>
        
        <div className="relative z-10">
          <div className="mb-16">
            <h2 className="text-3xl font-bold mb-3">Meet Our Leadership</h2>
            <p className="text-sm text-surface-variant">
              The visionaries steering WeCare towards new horizons of medical success.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {LEADERSHIP.map((leader) => (
              <div key={leader.id} className="group cursor-pointer">
                <div className="aspect-[4/5] rounded-2xl overflow-hidden mb-4 border-2 border-transparent group-hover:border-primary transition-all bg-surface-container-high">
                  <img
                    src={leader.image}
                    alt={leader.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <h4 className="font-bold text-lg text-white mb-1 group-hover:text-primary transition-colors">
                  {leader.name}
                </h4>
                <p className="text-xs font-semibold text-secondary-fixed mb-3">
                  {leader.role}
                </p>
                <p className="text-xs text-surface-variant/90 leading-relaxed">
                  {leader.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 max-w-7xl mx-auto text-center">
        <div className="bg-primary-container text-white p-12 md:p-16 rounded-[40px] shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 bg-radial-at-t from-primary/80 to-transparent opacity-40 pointer-events-none"></div>
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold mb-4">Ready for Better Health?</h2>
            <p className="text-base text-on-primary-container mb-8 leading-relaxed">
              Schedule a clinical diagnostic checkup or specialist consultation with our world-class medical team today. Experience healthcare that truly cares about you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => onNavigate('book')}
                className="bg-white text-primary px-8 py-3.5 rounded-full font-bold hover:bg-surface-container transition-all shadow-md active:scale-95 duration-200 cursor-pointer"
                id="about_cta_book"
              >
                Book an Appointment
              </button>
              <button
                onClick={() => onNavigate('depts')}
                className="bg-transparent border border-white text-white px-8 py-3.5 rounded-full font-bold hover:bg-white/10 transition-all active:scale-95 duration-200 cursor-pointer"
                id="about_cta_contact"
              >
                Our Departments
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
