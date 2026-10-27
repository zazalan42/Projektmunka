import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.35, ease: "easeOut" } },
  exit: { opacity: 0, transition: { duration: 0.25, ease: "easeIn" } },
};

const modalVariants = {
  hidden: { opacity: 0, y: 60, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    y: 40,
    scale: 0.97,
    transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
  },
};

const fieldVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.07 + 0.2,
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

export default function LoginModal({ isOpen, onClose }) {
  const [tab, setTab] = useState("login"); // 'login' | 'register'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
      setEmail("");
      setPassword("");
      setName("");
    }, 1800);
  };

  const loginFields = [
    { id: "login-email", label: "Email", type: "email", value: email, onChange: (e) => setEmail(e.target.value), placeholder: "your@email.com" },
    { id: "login-password", label: "Password", type: "password", value: password, onChange: (e) => setPassword(e.target.value), placeholder: "••••••••" },
  ];

  const registerFields = [
    { id: "register-name", label: "Full Name", type: "text", value: name, onChange: (e) => setName(e.target.value), placeholder: "Your Main Character Name" },
    { id: "register-email", label: "Email", type: "email", value: email, onChange: (e) => setEmail(e.target.value), placeholder: "your@email.com" },
    { id: "register-password", label: "Password", type: "password", value: password, onChange: (e) => setPassword(e.target.value), placeholder: "Something your therapist would approve" },
  ];

  const fields = tab === "login" ? loginFields : registerFields;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Blurred backdrop */}
          <motion.div
            className="fixed inset-0 z-50 bg-black/10"
            style={{ backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
            id="modal-backdrop"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 pointer-events-none">
            <motion.div
              className="glass-modal relative w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-8 sm:p-10 pointer-events-auto"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              id="login-modal"
              role="dialog"
              aria-modal="true"
              aria-label={tab === "login" ? "Login dialog" : "Register dialog"}
            >
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors duration-200 text-gray-400 hover:text-gray-700"
                aria-label="Close dialog"
                id="modal-close-btn"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>

              {/* Logo */}
              <motion.div
                className="flex items-center gap-2 mb-8"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.4 }}
              >
                <div className="w-6 h-6 rounded-full bg-black flex items-center justify-center">
                  <span className="text-white text-[8px] font-bold tracking-widest">AL</span>
                </div>
                <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-gray-900">
                  Aqua Luxe
                </span>
              </motion.div>

              {/* Tab switcher */}
              <motion.div
                className="flex gap-6 mb-8 border-b border-gray-100"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.15, duration: 0.4 }}
              >
                {["login", "register"].map((t) => (
                  <button
                    key={t}
                    onClick={() => { setTab(t); setSubmitted(false); }}
                    className={`relative pb-3 text-xs font-semibold tracking-[0.15em] uppercase transition-colors duration-300 ${
                      tab === t ? "text-gray-900" : "text-gray-400 hover:text-gray-600"
                    }`}
                    id={`modal-tab-${t}`}
                  >
                    {t === "login" ? "Sign In" : "Create Account"}
                    {tab === t && (
                      <motion.div
                        className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-gray-900"
                        layoutId="tab-indicator"
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      />
                    )}
                  </button>
                ))}
              </motion.div>

              {/* Form */}
              <AnimatePresence mode="wait">
                {!submitted ? (
                  <motion.form
                    key={tab}
                    onSubmit={handleSubmit}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="space-y-6">
                      {fields.map((field, i) => (
                        <motion.div
                          key={field.id}
                          custom={i}
                          variants={fieldVariants}
                          initial="hidden"
                          animate="visible"
                          className="relative"
                        >
                          <label
                            htmlFor={field.id}
                            className="block text-[10px] font-semibold tracking-[0.15em] uppercase text-gray-400 mb-2"
                          >
                            {field.label}
                          </label>
                          <input
                            id={field.id}
                            type={field.type}
                            value={field.value}
                            onChange={field.onChange}
                            placeholder={field.placeholder}
                            required
                            className="form-input"
                          />
                        </motion.div>
                      ))}
                    </div>

                    {tab === "login" && (
                      <motion.div
                        className="mt-4 text-right"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1, transition: { delay: 0.4, duration: 0.3 } }}
                      >
                        <button type="button" className="text-[10px] text-gray-400 hover:text-gray-700 tracking-wide transition-colors">
                          Forgot password?
                        </button>
                      </motion.div>
                    )}

                    <motion.button
                      type="submit"
                      className="mt-8 w-full bg-black text-white text-[11px] font-semibold tracking-[0.2em] uppercase py-4 rounded-full hover:bg-gray-800 transition-colors duration-300 relative overflow-hidden group"
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.2 }}
                      id="modal-submit-btn"
                    >
                      <span className="relative z-10">
                        {tab === "login" ? "Enter the Circle ✦" : "Join the Elite ✦"}
                      </span>
                    </motion.button>

                    {tab === "register" && (
                      <motion.p
                        className="mt-4 text-[10px] text-center text-gray-400 font-light"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1, transition: { delay: 0.5, duration: 0.3 } }}
                      >
                        By registering you agree to be slightly judged for your hydration choices.
                      </motion.p>
                    )}
                  </motion.form>
                ) : (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col items-center justify-center py-8 gap-4"
                  >
                    <motion.div
                      className="w-12 h-12 rounded-full bg-black flex items-center justify-center"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.1, duration: 0.4, type: "spring", stiffness: 200 }}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    </motion.div>
                    <p className="text-sm font-light text-gray-600 tracking-wide text-center">
                      {tab === "login" ? "Welcome back. Your water awaits." : "Account created. You are now a Main Character."}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
