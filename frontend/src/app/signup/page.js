"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AnimatePresence, motion } from "framer-motion";
import { Button, Input, Card } from "@/components/ui";
import BackToHomeLink from "@/components/BackToHomeLink";

const formVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 350, damping: 25 },
  },
};

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const PASSWORD_RULES = [
    { id: "len",   label: "8–16 characters",              test: (p) => p.length >= 8 && p.length <= 16 },
    { id: "upper", label: "At least one uppercase letter", test: (p) => /[A-Z]/.test(p) },
    { id: "num",   label: "At least one number",           test: (p) => /\d/.test(p) },
    { id: "sym",   label: "At least one special character (!@#$…)", test: (p) => /[^A-Za-z0-9]/.test(p) },
  ];

  function validate() {
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = "Full name is required";
    if (!email.trim()) nextErrors.email = "Email is required";
    if (!password) {
      nextErrors.password = ["Password is required"];
    } else {
      const failing = PASSWORD_RULES.filter((r) => !r.test(password)).map((r) => r.label);
      if (failing.length > 0) nextErrors.password = failing;
    }
    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    if (!validate()) {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 400);
      return;
    }
    setSubmitting(true);
    try {
      await signup(name, email, password);
      router.push("/dashboard");
    } catch (err) {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 400);
      if (err.details) {
        const nextErrors = {};
        err.details.forEach((issue) => {
          const key = issue.path.startsWith("body.") ? issue.path.slice(5) : issue.path;
          nextErrors[key] = issue.message;
        });
        setFieldErrors(nextErrors);
      } else {
        setError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-paper px-6 py-16 transition-colors duration-300">
      {/* Dynamic Animated Glows matching Finova design */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.25, 0.4, 0.25],
            x: [0, 40, 0],
            y: [0, -20, 0]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute -top-40 -left-40 h-[400px] w-[400px] rounded-full bg-horizon-dim blur-[100px]"
        />
        <motion.div
          animate={{
            scale: [1.15, 1, 1.15],
            opacity: [0.15, 0.3, 0.15],
            x: [0, -30, 0],
            y: [0, 30, 0]
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute -bottom-40 -right-40 h-[450px] w-[450px] rounded-full bg-horizon blur-[120px]"
        />
      </div>

      <motion.div
        animate={{ x: isShaking ? [-8, 8, -6, 6, -4, 4, 0] : 0 }}
        transition={{ type: "tween", duration: 0.4, ease: "easeInOut" }}
        className="z-10 w-full max-w-sm"
      >
        <div className="mb-4">
          <BackToHomeLink />
        </div>
        <Card layoutId="auth-card" className="w-full bg-paper-raised/80 shadow-2xl backdrop-blur-md border border-line/60 p-6 sm:p-8">
          <p className="font-figure text-[10px] uppercase tracking-[0.3em] text-horizon font-bold">Finsight</p>
          <h1 className="font-screamer mt-3 text-4xl sm:text-5xl text-ink tracking-wide leading-none uppercase">Create Account</h1>

          <motion.form
            variants={formVariants}
            initial="hidden"
            animate="visible"
            onSubmit={handleSubmit}
            className="mt-8 space-y-5"
          >
            <motion.div variants={itemVariants}>
              <Input
                id="name"
                label="Full name"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
                }}
                error={fieldErrors.name}
                placeholder="Tony Stark"
                className="font-editorial"
              />
            </motion.div>

            <motion.div variants={itemVariants}>
              <Input
                id="email"
                label="Email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }}
                error={fieldErrors.email}
                placeholder="you@example.com"
                className="font-editorial"
              />
            </motion.div>

            <motion.div variants={itemVariants}>
              <Input
                id="password"
                label="Password"
                type="password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }}
                error={Array.isArray(fieldErrors.password) ? " " : fieldErrors.password}
                placeholder="Min 8 chars, uppercase, number, symbol"
                className="font-editorial"
              />
              {/* Live requirements checklist — shown whenever the field has content */}
              {password && (
                <div className="mt-2 rounded-lg border border-line/60 bg-paper px-3 py-2.5 space-y-1">
                  {PASSWORD_RULES.map((rule) => {
                    const passing = rule.test(password);
                    return (
                      <p key={rule.id} className={`flex items-center gap-2 text-[11px] font-editorial ${
                        passing ? "text-signal-pos" : "text-signal-neg"
                      }`}>
                        <span className="text-base leading-none">{passing ? "✓" : "✗"}</span>
                        {rule.label}
                      </p>
                    );
                  })}
                </div>
              )}
              {/* Static hint when field is empty */}
              {!password && !fieldErrors.password && (
                <p className="mt-1.5 text-[11px] text-ink-soft font-editorial">
                  8–16 chars · uppercase · number · special character
                </p>
              )}
            </motion.div>

            <motion.div variants={itemVariants} className="pt-2">
              <AnimatePresence mode="popLayout">
                {error ? (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="text-xs text-signal-neg mb-4 p-2.5 rounded bg-signal-neg/10 border border-signal-neg/20 font-editorial"
                  >
                    {error}
                  </motion.p>
                ) : null}
              </AnimatePresence>
              
              <Button 
                type="submit" 
                variant="accent" 
                className="w-full py-3.5 font-screamer text-lg tracking-wide uppercase transition-all duration-300 shadow-[0_4px_12px_var(--color-horizon-dim)] hover:shadow-[0_4px_24px_rgba(214,255,98,0.35)]" 
                disabled={submitting}
              >
                {submitting ? "Creating account…" : "Create account"}
              </Button>
            </motion.div>
          </motion.form>

          <p className="mt-8 text-center text-sm text-ink-soft font-editorial">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-ink underline underline-offset-4 hover:text-horizon transition-colors">
              Log in
            </Link>
          </p>
        </Card>
      </motion.div>
    </main>
  );
}
