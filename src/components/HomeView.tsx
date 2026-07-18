import { motion } from 'motion/react';
import { ViewType, Article } from '../types';
import { ARTICLES } from '../data';
import { useState } from 'react';

interface HomeViewProps {
  onNavigate: (view: ViewType) => void;
  onSelectArticle: (article: Article) => void;
}

export default function HomeView({ onNavigate, onSelectArticle }: HomeViewProps) {
  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative min-h-[680px] md:min-h-[750px] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div
            className="bg-cover bg-center w-full h-full transform scale-105 animate-[pulse_10s_infinite_alternate]"
            style={{
              backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuAaclcoEQ1HF4sX2ENLfEDVcoAGBAmY0iXVcsJRQ5Caw5BkO1hDd0ROKhVPhr4-hd4-1StxH9-dYAu0QJ3_XElOuIIMGbLZHpW4_WWnl9sABKtaQUY5JEfrQLTlmyce60nC3MVx0Zp7KJ0jDAt6dX8WbOUJtqVmf9vrgXzgDOQBH7ayL56DMHa8ThLx5uR4d_eVwoh0A-cDR0K0v-ihQ1Uv1M8ZSOML9qhDFV6ooyWrmEtz7V259uF_eF2-kZHqRy7pUwA3FrW09bI')`
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent"></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 w-full relative z-10 py-12">
          <div className="max-w-2xl">
            <motion.span
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-block px-4 py-1.5 rounded-full bg-secondary-container/30 text-secondary font-semibold text-xs mb-6 border border-secondary/20"
            >
              Excellence in Healthcare
            </motion.span>
            
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl md:text-6xl font-extrabold text-primary leading-tight mb-6"
            >
              Your Health, <br />
              <span className="text-on-background">Our Priority.</span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg text-on-surface-variant mb-10 max-w-lg leading-relaxed"
            >
              Experience world-class medical care with WeCare Hospitals. Our expert team utilizes state-of-the-art technology to provide personalized treatment for every patient.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <button
                onClick={() => onNavigate('book')}
                className="bg-primary text-on-primary px-8 py-4 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-primary-container transition-all active:scale-95 shadow-lg cursor-pointer text-base"
                id="hero_book_appt"
              >
                Book Appointment
                <span className="material-symbols-outlined">calendar_today</span>
              </button>
              <button
                onClick={() => onNavigate('depts')}
                className="bg-white/90 text-primary border-2 border-primary/20 px-8 py-4 rounded-xl font-semibold flex items-center justify-center gap-2 hover:border-primary hover:bg-white transition-all active:scale-95 cursor-pointer text-base"
                id="hero_services_btn"
              >
                Our Services
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Bento Grid (Quick Links) */}
      <section className="py-6 max-w-7xl mx-auto px-6 relative z-20 -mt-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Emergency Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            onClick={() => onNavigate('book')}
            className="glass-card p-8 rounded-2xl hover-lift group cursor-pointer border-l-4 border-l-error"
            id="bento_emergency"
          >
            <div className="w-14 h-14 rounded-full bg-error-container flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-error text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                emergency
              </span>
            </div>
            <h3 className="text-xl font-bold text-on-background mb-2">Emergency Care</h3>
            <p className="text-sm text-on-surface-variant mb-4 leading-relaxed">
              Immediate critical care available 24/7 for life-threatening situations. Call dispatchers directly.
            </p>
            <span className="text-error font-bold text-sm flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Call 911 Now <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </span>
          </motion.div>

          {/* Find a Doctor Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            onClick={() => onNavigate('doctors')}
            className="glass-card p-8 rounded-2xl hover-lift group cursor-pointer border-l-4 border-l-primary"
            id="bento_find_doctor"
          >
            <div className="w-14 h-14 rounded-full bg-primary-fixed flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-primary text-3xl">
                person_search
              </span>
            </div>
            <h3 className="text-xl font-bold text-on-background mb-2">Find a Doctor</h3>
            <p className="text-sm text-on-surface-variant mb-4 leading-relaxed">
              Search our network of over 500+ specialists by medical name, department or availability.
            </p>
            <span className="text-primary font-bold text-sm flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Search Directory <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </span>
          </motion.div>

          {/* Our Services Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            onClick={() => onNavigate('depts')}
            className="glass-card p-8 rounded-2xl hover-lift group cursor-pointer border-l-4 border-l-secondary"
            id="bento_services"
          >
            <div className="w-14 h-14 rounded-full bg-secondary-container flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-secondary text-3xl">
                medical_services
              </span>
            </div>
            <h3 className="text-xl font-bold text-on-background mb-2">Our Services</h3>
            <p className="text-sm text-on-surface-variant mb-4 leading-relaxed">
              Explore our wide range of clinical departments, laboratory studies, and diagnostic suites.
            </p>
            <span className="text-secondary font-bold text-sm flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              View Departments <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </span>
          </motion.div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-surface-container-low">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4 tracking-tight">
              Why Choose WeCare?
            </h2>
            <p className="text-base text-on-surface-variant leading-relaxed">
              We combine clinical expertise with compassionate care to ensure the absolute best possible health outcomes for our patients.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-surface-container-highest rounded-full flex items-center justify-center mb-6 shadow-xs border border-outline-variant/30">
                <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                  group
                </span>
              </div>
              <h4 className="text-lg font-bold text-on-background mb-2">Professional Staff</h4>
              <p className="text-sm text-on-surface-variant leading-relaxed max-w-xs">
                Our board-certified physicians, surgeon teams, and dedicated nursing staff are leaders in their respective fields.
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-surface-container-highest rounded-full flex items-center justify-center mb-6 shadow-xs border border-outline-variant/30">
                <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                  schedule
                </span>
              </div>
              <h4 className="text-lg font-bold text-on-background mb-2">24/7 Compassionate Care</h4>
              <p className="text-sm text-on-surface-variant leading-relaxed max-w-xs">
                Round-the-clock patient monitoring, diagnostic reviews, and immediate response support services for all conditions.
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-surface-container-highest rounded-full flex items-center justify-center mb-6 shadow-xs border border-outline-variant/30">
                <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                  biotech
                </span>
              </div>
              <h4 className="text-lg font-bold text-on-background mb-2">Modern Technology</h4>
              <p className="text-sm text-on-surface-variant leading-relaxed max-w-xs">
                Equipped with high-resolution magnetic resonance imaging and futuristic robotic-assisted surgical systems.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Latest News / Health Insights */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-primary mb-2 tracking-tight">
                Health Insights
              </h2>
              <p className="text-base text-on-surface-variant">
                Latest scientific news and professional wellness tips for a healthier, safer life.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {ARTICLES.map((article, idx) => (
              <motion.article
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                key={article.id}
                onClick={() => onSelectArticle(article)}
                className="bg-surface-container-lowest rounded-2xl overflow-hidden border border-outline-variant/50 hover-lift cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="h-56 relative overflow-hidden bg-surface-container-high">
                    <img
                      src={article.image}
                      alt={article.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className={`absolute top-4 left-4 ${article.bgClass} text-on-primary text-xs font-bold px-3 py-1 rounded-full`}>
                      {article.category}
                    </span>
                  </div>
                  <div className="p-6">
                    <time className="text-xs text-outline font-semibold block mb-2">{article.date}</time>
                    <h4 className="text-lg font-bold text-on-background mb-3 group-hover:text-primary transition-colors line-clamp-2">
                      {article.title}
                    </h4>
                    <p className="text-sm text-on-surface-variant line-clamp-3 leading-relaxed">
                      {article.excerpt}
                    </p>
                  </div>
                </div>
                <div className="p-6 pt-0">
                  <span className="text-primary font-bold text-sm flex items-center gap-1 group-hover:underline">
                    Read More <span className="material-symbols-outlined text-sm">open_in_new</span>
                  </span>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
