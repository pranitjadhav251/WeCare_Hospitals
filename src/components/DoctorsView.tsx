import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { DOCTORS } from '../data';
import { ViewType, Doctor } from '../types';

interface DoctorsViewProps {
  onNavigate: (view: ViewType) => void;
  selectedDeptFilter: string;
  onSelectDeptFilter: (deptId: string) => void;
  onPreSelectDoctor: (doctorName: string, departmentName: string) => void;
}

export default function DoctorsView({
  onNavigate,
  selectedDeptFilter,
  onSelectDeptFilter,
  onPreSelectDoctor
}: DoctorsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Get unique departments for filter chips
  const departments = useMemo(() => {
    const list = new Set(DOCTORS.map((doc) => doc.department));
    return ['All', ...Array.from(list)];
  }, []);

  // Filter and search doctors
  const filteredDoctors = useMemo(() => {
    return DOCTORS.filter((doc) => {
      const matchesDept =
        selectedDeptFilter === 'All' || doc.department === selectedDeptFilter;
      const matchesQuery =
        doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.department.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesDept && matchesQuery;
    });
  }, [selectedDeptFilter, searchQuery]);

  // Group filtered doctors by department for structural rendering
  const groupedDoctors = useMemo(() => {
    const groups: Record<string, Doctor[]> = {};
    filteredDoctors.forEach((doc) => {
      if (!groups[doc.department]) {
        groups[doc.department] = [];
      }
      groups[doc.department].push(doc);
    });
    return groups;
  }, [filteredDoctors]);

  const handleBookDoctor = (doc: Doctor) => {
    onPreSelectDoctor(doc.name, doc.department);
    onNavigate('book');
  };

  return (
    <div className="py-12 px-6 max-w-7xl mx-auto">
      {/* Hero Header with Doctor Avatar Bubble */}
      <section className="mb-12">
        <div className="bg-surface-container rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center gap-8 border border-outline-variant/30">
          <div className="md:w-2/3">
            <h2 className="text-3xl md:text-5xl font-extrabold mb-4 text-primary tracking-tight">
              Meet Our Specialists
            </h2>
            <p className="text-base md:text-lg text-on-surface-variant max-w-2xl leading-relaxed">
              Our world-class medical team combines advanced clinical excellence with compassionate, patient-first care. Filter by clinical department or search by keyword to find the right specialist for your healthcare journey.
            </p>
          </div>
          <div className="md:w-1/3 flex justify-center">
            <div className="w-44 h-44 rounded-full border-8 border-white shadow-lg overflow-hidden relative shrink-0">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAAbMpw30NfUzqI_OiFFT2QhHYt3eMkb5PMLwoZKpLge5psc2fvE-V3xOG_Ms5K8TjorKCg1A81GonavEN2YecZlHgNG150-u9Da-WSWsysyIJ-ioc2xGq6FW00Ny06cyzHP93--dFYn8GDwjTqeBtfnAwMlJrSUHvuq45UFNZH6N9HGrqWEHCbWI6GKrFbJ2Za2hKXd7vj7a_p48V7AdkSl9plvLwirpPSpObOOd1XokmazVgU2HDSdcLVfFbRBT8Ok26fqoZE4dE"
                alt="Smiling Doctor portrait"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Search and Filter Controls */}
      <section className="mb-12 bg-white p-6 rounded-2xl border border-outline-variant/50 shadow-xs flex flex-col md:flex-row gap-6 justify-between items-center">
        {/* Department Chips */}
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {departments.map((dept) => (
            <button
              key={dept}
              onClick={() => onSelectDeptFilter(dept)}
              className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                selectedDeptFilter === dept
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
              }`}
              id={`filter_${dept}`}
            >
              {dept}
            </button>
          ))}
        </div>

        {/* Name/Specialty Search Input */}
        <div className="relative w-full md:w-80">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-lg">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search doctor or specialty..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all bg-surface"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-sm">close</span>
            </button>
          )}
        </div>
      </section>

      {/* Grouped Department Lists */}
      <section className="space-y-16">
        {Object.keys(groupedDoctors).length === 0 ? (
          <div className="text-center py-12 bg-surface-container-low rounded-2xl border border-outline-variant/30">
            <span className="material-symbols-outlined text-[48px] text-outline mb-2">person_off</span>
            <h3 className="text-lg font-bold text-on-surface">No specialists found</h3>
            <p className="text-sm text-on-surface-variant mt-1">Try adjusting your filters or search keywords.</p>
          </div>
        ) : (
          Object.keys(groupedDoctors).map((deptName) => (
            <div key={deptName} className="animate-[fadeIn_0.4s_ease-out]">
              {/* Department Heading */}
              <div className="flex items-center gap-3 mb-6 border-b border-outline-variant/30 pb-3">
                <span className="material-symbols-outlined text-primary text-2xl font-bold">
                  {deptName === 'Cardiology' ? 'favorite' : deptName === 'Pediatrics' ? 'child_care' : deptName === 'Neurology' ? 'neurology' : 'medical_information'}
                </span>
                <h3 className="text-xl md:text-2xl font-extrabold text-on-background">
                  {deptName} Department
                </h3>
                <span className="bg-primary/10 text-primary px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                  {groupedDoctors[deptName].length} Available
                </span>
              </div>

              {/* Doctors Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {groupedDoctors[deptName].map((doc) => (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                    key={doc.id}
                    className="doctor-card bg-surface-container-lowest border border-outline-variant/60 rounded-xl overflow-hidden hover:shadow-md hover:scale-[1.01] transition-all flex flex-col justify-between group"
                  >
                    <div>
                      {/* Image Frame */}
                      <div className="h-64 overflow-hidden bg-surface-container-high relative">
                        <img
                          src={doc.image}
                          alt={doc.name}
                          referrerPolicy="no-referrer"
                          className="doctor-image w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute bottom-3 right-3 bg-white/95 text-on-surface text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></span>
                          On Duty
                        </span>
                      </div>

                      {/* Info Detail */}
                      <div className="p-5">
                        <h4 className="text-lg font-bold text-on-surface mb-1 group-hover:text-primary transition-colors">
                          {doc.name}
                        </h4>
                        <p className="text-xs font-semibold text-secondary mb-3">
                          {doc.title}
                        </p>
                        
                        {doc.bio && (
                          <p className="text-xs text-on-surface-variant leading-relaxed mb-4 italic line-clamp-2">
                            "{doc.bio}"
                          </p>
                        )}

                        <div className="flex items-center gap-2 text-on-surface-variant text-xs">
                          <span className="material-symbols-outlined text-sm text-primary">schedule</span>
                          <span>{doc.schedule}</span>
                        </div>
                      </div>
                    </div>

                    {/* Booking Trigger */}
                    <div className="p-5 pt-0">
                      <button
                        onClick={() => handleBookDoctor(doc)}
                        className="w-full bg-primary text-on-primary py-2.5 rounded-lg font-bold text-xs hover:bg-primary-container active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                        id={`book_doc_${doc.id}`}
                      >
                        <span className="material-symbols-outlined text-sm">calendar_month</span>
                        Book Appointment
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
