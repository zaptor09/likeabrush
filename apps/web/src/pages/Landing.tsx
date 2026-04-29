import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuthStore } from "../store/auth";

const LOTS_DEMO = [
  { name: "Café offert", color: "#FF6B35", chance: 30 },
  { name: "Croissant", color: "#4ECDC4", chance: 25 },
  { name: "-10%", color: "#FFE66D", chance: 20 },
  { name: "Éclair", color: "#A8DADC", chance: 15 },
  { name: "Tarte", color: "#F4A261", chance: 10 },
];

const STEPS = [
  {
    icon: "📱",
    title: "Configurez votre roue",
    desc: "Ajoutez vos lots, personnalisez les couleurs et reliez votre fiche Google.",
  },
  {
    icon: "🪄",
    title: "Programmez votre carte NFC",
    desc: "L'URL de redirection pointe vers votre fiche Google Reviews.",
  },
  {
    icon: "⭐",
    title: "Le client laisse un avis",
    desc: "Il scanne la carte, dépose son avis, puis retourne sur la roue.",
  },
  {
    icon: "🎉",
    title: "Il tourne et gagne un lot",
    desc: "Le voucher est envoyé automatiquement par email.",
  },
];

const FEATURES = [
  { icon: "🎰", title: "Roue personnalisable", desc: "Couleurs, logo, lots et probabilités configurables en quelques clics." },
  { icon: "📧", title: "Emails automatiques", desc: "Chaque gagnant reçoit son voucher instantanément par email." },
  { icon: "📡", title: "Multi-cartes NFC", desc: "Créez autant de cartes que de points de vente." },
  { icon: "📊", title: "Suivi des participants", desc: "Tableau de bord avec la liste complète des clients et leurs lots." },
  { icon: "🌍", title: "Bilingue FR / EN", desc: "Interface et emails disponibles en français et en anglais." },
  { icon: "📲", title: "PWA installable", desc: "Fonctionne hors-ligne et s'installe comme une app native." },
];

/** Mini roue SVG décorative pour la hero section */
function WheelDecoration() {
  const total = LOTS_DEMO.reduce((s, l) => s + l.chance, 0);
  let angle = -90;
  const radius = 120;
  const cx = 130;
  const cy = 130;

  const slices = LOTS_DEMO.map((lot) => {
    const deg = (lot.chance / total) * 360;
    const startRad = (angle * Math.PI) / 180;
    const endRad = ((angle + deg) * Math.PI) / 180;
    const x1 = cx + radius * Math.cos(startRad);
    const y1 = cy + radius * Math.sin(startRad);
    const x2 = cx + radius * Math.cos(endRad);
    const y2 = cy + radius * Math.sin(endRad);
    const large = deg > 180 ? 1 : 0;

    const midRad = ((angle + deg / 2) * Math.PI) / 180;
    const tx = cx + (radius * 0.62) * Math.cos(midRad);
    const ty = cy + (radius * 0.62) * Math.sin(midRad);

    const path = `M${cx},${cy} L${x1},${y1} A${radius},${radius} 0 ${large} 1 ${x2},${y2} Z`;
    angle += deg;
    return { path, color: lot.color, label: lot.name, tx, ty, midRad };
  });

  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
      className="drop-shadow-2xl"
    >
      <svg viewBox="0 0 260 260" width="260" height="260">
        {slices.map((s, i) => (
          <g key={i}>
            <path d={s.path} fill={s.color} stroke="#fff" strokeWidth="2" />
            <text
              x={s.tx}
              y={s.ty}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#fff"
              fontSize="10"
              fontWeight="bold"
              transform={`rotate(${(s.midRad * 180) / Math.PI + 90}, ${s.tx}, ${s.ty})`}
              style={{ pointerEvents: "none" }}
            >
              {s.label}
            </text>
          </g>
        ))}
        <circle cx={cx} cy={cy} r="18" fill="#fff" stroke="#FF6B35" strokeWidth="3" />
        <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="middle" fontSize="14">
          🎰
        </text>
      </svg>
    </motion.div>
  );
}

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5 },
  }),
};

export default function Landing() {
  const token = useAuthStore((s) => s.token);

  return (
    <div className="min-h-screen bg-white font-sans overflow-x-hidden">
      {/* ── Nav ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-base shadow">
              🎰
            </div>
            <span className="font-extrabold text-gray-900 text-lg tracking-tight">TapX</span>
          </div>
          <div className="flex items-center gap-3">
            {token ? (
              <Link to="/dashboard" className="btn-primary text-sm py-2 px-5">
                Tableau de bord →
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Connexion
                </Link>
                <Link to="/signup" className="btn-primary text-sm py-2 px-5">
                  Essayer gratuitement
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Fond dégradé */}
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 70% 40%, #FF6B3522 0%, transparent 70%), radial-gradient(ellipse 60% 50% at 20% 80%, #4ECDC422 0%, transparent 70%)",
          }}
        />

        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          {/* Texte */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 bg-orange-50 text-primary border border-orange-100 rounded-full px-4 py-1.5 text-sm font-semibold mb-6"
            >
              <span>🆓</span> 100% gratuit — Aucune carte bancaire
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight"
            >
              Transformez vos avis{" "}
              <span className="text-primary">Google</span> en{" "}
              <span className="relative">
                cadeaux
                <svg
                  className="absolute -bottom-1 left-0 w-full"
                  viewBox="0 0 200 8"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0,5 Q50,0 100,5 Q150,10 200,5"
                    stroke="#FF6B35"
                    strokeWidth="3"
                    fill="none"
                  />
                </svg>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-6 text-xl text-gray-500 leading-relaxed"
            >
              Une carte NFC, un avis Google, une roue de la fortune. Boostez vos
              avis et fidélisez vos clients en quelques secondes.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Link to="/signup" className="btn-primary text-base py-3.5 px-8 shadow-lg shadow-orange-200">
                Créer mon compte gratuit →
              </Link>
              <Link to="/login" className="btn-secondary text-base py-3.5 px-8">
                Se connecter
              </Link>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-4 text-xs text-gray-400"
            >
              ✓ Pas de carte bancaire &nbsp;·&nbsp; ✓ Setup en 5 minutes &nbsp;·&nbsp; ✓ MVP gratuit
            </motion.p>
          </div>

          {/* Roue animée */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 80 }}
            className="flex justify-center items-center"
          >
            <div className="relative">
              {/* Halo */}
              <div className="absolute inset-0 rounded-full bg-primary/10 blur-3xl scale-110" />
              {/* Flèche */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-3 z-10">
                <div
                  className="w-0 h-0"
                  style={{
                    borderLeft: "14px solid transparent",
                    borderRight: "14px solid transparent",
                    borderTop: "28px solid #FF6B35",
                    filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.2))",
                  }}
                />
              </div>
              <WheelDecoration />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Comment ça marche ── */}
      <section className="py-20 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-extrabold text-gray-900">Comment ça marche ?</h2>
            <p className="text-gray-500 mt-2">4 étapes, moins de 5 minutes de setup</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((step, i) => (
              <motion.div
                key={i}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 relative"
              >
                <div className="absolute -top-3 -left-3 w-8 h-8 bg-primary text-white text-sm font-bold rounded-full flex items-center justify-center shadow">
                  {i + 1}
                </div>
                <div className="text-4xl mb-4">{step.icon}</div>
                <h3 className="font-bold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Fonctionnalités ── */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-extrabold text-gray-900">Tout ce qu'il vous faut</h2>
            <p className="text-gray-500 mt-2">Un SaaS clé en main, sans complexité</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div
                key={i}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="group p-6 rounded-2xl border border-gray-100 hover:border-primary/30 hover:shadow-md transition-all bg-white"
              >
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="font-bold text-gray-900 mb-1">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA final ── */}
      <section className="py-20 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-primary to-orange-400 rounded-3xl p-10 text-white shadow-2xl shadow-orange-200"
          >
            <div className="text-5xl mb-4">🎰</div>
            <h2 className="text-3xl font-extrabold mb-3">Prêt à lancer votre roue ?</h2>
            <p className="text-orange-100 mb-8 text-lg">
              Créez votre compte en 30 secondes, configurez votre première roue et
              commencez à collecter des avis dès aujourd'hui.
            </p>
            <Link
              to="/signup"
              className="inline-block bg-white text-primary font-bold px-10 py-4 rounded-xl hover:bg-orange-50 active:scale-95 transition-all text-lg shadow-lg"
            >
              Commencer gratuitement →
            </Link>
            <p className="mt-4 text-orange-200 text-sm">
              Compte démo disponible : demo@tapx.io / Demo1234!
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-gray-100 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <span className="text-base">🎰</span>
            <span className="font-bold text-gray-600">TapX</span>
            <span>— Roue de la fortune post-avis Google</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-gray-400">
            <Link to="/login" className="hover:text-gray-700 transition-colors">Connexion</Link>
            <Link to="/signup" className="hover:text-gray-700 transition-colors">Inscription</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
