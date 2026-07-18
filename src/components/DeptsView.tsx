import { motion } from 'motion/react';
import { DEPARTMENTS } from '../data';
import { ViewType, Department } from '../types';

interface DeptsViewProps {
  onNavigate: (view: ViewType) => void;
  onSelectDeptFilter: (deptId: string) => void;
}

export default function DeptsView({ onNavigate, onSelectDeptFilter }: DeptsViewProps) {
  const handleViewDoctors = (deptId: string) => {
    onSelectDeptFilter(deptId);
    onNavigate('doctors');
  };

  return (
    <div className="py-12">
      {/* Hero Intro */}
      <section className="mb-16 text-center max-w-3xl mx-auto px-6 animate-[fadeIn_0.5s_ease-out]">
        <h2 className="text-3xl md:text-5xl font-extrabold text-on-background mb-4 tracking-tight leading-tight">
          Clinical Excellence
        </h2>
        <p className="text-base md:text-lg text-on-surface-variant leading-relaxed">
          Explore our specialized medical departments, where world-class clinical intelligence meets compassionate, highly trained specialists.
        </p>
      </section>

      {/* Bento Grid for Departments */}
      <section className="px-6 max-w-7xl mx-auto mb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {DEPARTMENTS.map((dept, idx) => (
            <motion.article
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              key={dept.id}
              className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-8 hover-lift flex flex-col justify-between"
            >
              <div>
                <div className={`w-14 h-14 rounded-xl ${dept.bgContainerColor} flex items-center justify-center mb-6`}>
                  <span className={`material-symbols-outlined ${dept.textColor} text-3xl`}>
                    {dept.icon}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-on-surface mb-3">{dept.name}</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
                  {dept.description}
                </p>
              </div>

              <div className="flex items-center justify-between mt-auto pt-4 border-t border-outline-variant/10">
                <button
                  onClick={() => handleViewDoctors(dept.id)}
                  className="text-primary font-bold text-xs flex items-center gap-1 hover:gap-2 transition-all cursor-pointer"
                  id={`view_docs_${dept.id}`}
                >
                  View Doctors <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </button>
              </div>
            </motion.article>
          ))}

          {/* Emergency Asymmetric Card */}
          <motion.article
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: DEPARTMENTS.length * 0.08 }}
            className="bg-primary text-on-primary rounded-2xl p-8 flex flex-col justify-center relative overflow-hidden group border border-primary"
            id="dept_emergency_card"
          >
            <div className="absolute -right-8 -bottom-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
              <span className="material-symbols-outlined text-[130px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                emergency
              </span>
            </div>
            
            <h3 className="text-2xl font-bold mb-3 z-10">Emergency 24/7</h3>
            <p className="text-sm mb-6 z-10 opacity-90 leading-relaxed">
              Immediate clinical intervention for trauma, critical incidents, and life-threatening medical conditions.
            </p>
            <a
              href="tel:911"
              className="bg-white text-primary text-center px-6 py-3 rounded-full font-bold text-sm z-10 active:scale-95 transition-all shadow-md hover:bg-surface-bright"
            >
              Call 911 Now
            </a>
          </motion.article>
        </div>
      </section>

      {/* Appointment Teaser */}
      <section className="max-w-7xl mx-auto px-6 mb-12">
        <div className="relative rounded-[32px] overflow-hidden p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 bg-primary-container text-on-primary-container shadow-md border border-primary/20">
          <div className="absolute inset-0 bg-gradient-to-r from-primary-container/90 to-primary opacity-90 pointer-events-none"></div>
          
          <div className="z-10 text-center md:text-left">
            <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-2">Ready to consult?</h2>
            <p className="text-sm text-white/80 leading-relaxed max-w-md">
              Select a clinical department from above to view available specialists, or book a general diagnostic check-up session.
            </p>
          </div>
          
          <button
            onClick={() => onNavigate('book')}
            className="z-10 bg-white text-primary px-8 py-3.5 rounded-full font-bold shadow-lg hover:bg-surface-bright transition-colors active:scale-95 duration-200 cursor-pointer shrink-0 text-sm"
            id="dept_teaser_book"
          >
            Book Appointment
          </button>
        </div>
      </section>
    </div>
  );
}
