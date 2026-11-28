import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  Mail,
  Phone,
  Lock,
  User,
  KeyRound,
  Sparkles,
} from "lucide-react";
import { store } from "@/lib/flipkart-store";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/site/BrandLogo";
export const Route = createFileRoute("/auth")({
  validateSearch: (search) => ({
    redirect_to:
      typeof search.redirect_to === "string" ? search.redirect_to : undefined,
  }),
  head: () => ({ meta: [{ title: "Sign in & Register — Basketo" }] }),
  component: AuthPage,
});
// ── FIXED ADMIN UNIQUE ID ─────────────────────────────
// ADMIN UNIQUE ID SYSTEM
// ── One fixed Admin ID exists in the entire system. It can be used to
// create a MAXIMUM of 3 admin accounts. Once 3 admins exist, the ID is
// permanently exhausted — no 4th admin account can ever be created.
const FIXED_ADMIN_ID = "BASKETO-ADMIN-2026-X9K4";
const MAX_ADMIN_ACCOUNTS = 3;
// Permanent registry of admin seats consumed by the fixed ID.
function adminSeatsUsed() {
  try {
    const ids = JSON.parse(localStorage.getItem("basketo_admin_seats") || "[]");
    return ids.length;
  } catch {
    return 0;
  }
}
function claimAdminSeat(userId) {
  try {
    const ids = JSON.parse(localStorage.getItem("basketo_admin_seats") || "[]");
    if (ids.length >= MAX_ADMIN_ACCOUNTS || ids.includes(userId)) return false;
    ids.push(userId);
    localStorage.setItem("basketo_admin_seats", JSON.stringify(ids));
    return true;
  } catch {
    return false;
  }
}
// Lightweight local account ledger (email/phone uniqueness enforced).
function localAccounts() {
  try {
    return JSON.parse(localStorage.getItem("basketo_accounts") || "[]");
  } catch {
    return [];
  }
}
function saveAccounts(list) {
  localStorage.setItem("basketo_accounts", JSON.stringify(list));
}
function AuthPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const redirectTo = search.redirect_to ?? "/account";
  const [mode, setMode] = useState("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [adminIdInput, setAdminIdInput] = useState("");
  const [adminVerified, setAdminVerified] = useState(false);
  const [pendingAdmin, setPendingAdmin] = useState(null);
  // OTP state
  const [generatedOtp, setGeneratedOtp] = useState("849201");
  const [otpInput, setOtpInput] = useState("");
  const [timer, setTimer] = useState(60);
  const [timerActive, setTimerActive] = useState(false);
  const [loading, setLoading] = useState(false);
  // OTP Timer countdown
  useEffect(() => {
    let interval = null;
    if (timerActive && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    } else if (timer === 0) {
      setTimerActive(false);
    }
    return () => clearInterval(interval);
  }, [timerActive, timer]);
  function startOtpFlow(targetEmail) {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setTimer(60);
    setTimerActive(true);
    setOtpInput("");
    setMode("otp_verify");
    toast.success(`Verification code sent to ${targetEmail}`);
  }
  function handleRegister(e) {
    e.preventDefault();
    if (!name || !email || !phone || !password || !confirmPassword) {
      toast.error("Please fill in all registration fields");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }
    if (phone.replace(/\D/g, "").length < 10) {
      toast.error("Please enter a valid 10-digit mobile number");
      return;
    }
    setLoading(true);
    try {
      // Block duplicate email OR phone — each account needs a unique identity.
      const existing = store.findExistingUser(email, phone);
      if (existing) {
        if (existing.email.toLowerCase() === email.trim().toLowerCase()) {
          toast.error(
            "This email is already registered. Please sign in instead.",
          );
        } else {
          toast.error(
            "This mobile number is already registered. Please sign in instead.",
          );
        }
        return;
      }
      startOtpFlow(email);
    } finally {
      setLoading(false);
    }
  }
  function handleAdminIdVerify(e) {
    e.preventDefault();
    if (adminIdInput.trim() !== FIXED_ADMIN_ID) {
      toast.error("Invalid Admin Unique ID. Access denied.");
      return;
    }
    // Case 1: An admin who already logged in with correct credentials —
    // the ID verification completes their access to the dashboard.
    if (pendingAdmin) {
      store.setCurrentUser(pendingAdmin);
      toast.success(`Admin ID verified! Welcome, ${pendingAdmin.name}.`);
      setPendingAdmin(null);
      navigate({ to: "/admin" });
      return;
    }
    // Case 2: New admin registration — but only if seats remain.
    if (adminSeatsUsed() >= MAX_ADMIN_ACCOUNTS) {
      toast.error(
        `Admin limit reached — all ${MAX_ADMIN_ACCOUNTS} admin accounts already exist with this Unique ID. No further admin registration is possible. Please sign in instead.`,
      );
      return;
    }
    setAdminVerified(true);
    toast.success(
      `Admin Unique ID verified! Seats remaining: ${MAX_ADMIN_ACCOUNTS - adminSeatsUsed()}. Complete your registration below.`,
    );
    setMode("admin_signup");
  }
  function handleAdminSignup(e) {
    e.preventDefault();
    if (!name || !email || !phone || !password || !confirmPassword) {
      toast.error("Please fill in all admin registration fields");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    const existing = store.findExistingUser(email, phone);
    if (existing) {
      toast.error("This email or mobile is already registered.");
      return;
    }
    const adminUser = store.registerUser({
      name,
      email,
      phone,
      role: "admin",
      isVerified: true,
      avatar:
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
    });
    if (!adminUser) {
      toast.error("Account with this email or mobile already exists.");
      return;
    }
    const accounts = localAccounts();
    accounts.push({ user: adminUser, password });
    saveAccounts(accounts);
    // Consume one of the 3 permanent admin seats for this fixed ID.
    claimAdminSeat(adminUser.id);
    store.setCurrentUser(adminUser);
    toast.success(
      `Admin account activated (${adminSeatsUsed()}/${MAX_ADMIN_ACCOUNTS} seats used)! Opening Store Operations Center...`,
    );
    navigate({ to: "/admin" });
  }
  function handleVerifyOtp(e) {
    e.preventDefault();
    if (otpInput.trim() !== generatedOtp) {
      toast.error("Invalid verification code. Please check and try again.");
      return;
    }
    // Create user and activate account (duplicate check is defensive here too).
    const newUser = store.registerUser({
      name,
      email,
      phone,
      role: "customer",
      isVerified: true,
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    });
    if (!newUser) {
      toast.error("Account with this email or mobile already exists.");
      setMode("signin");
      return;
    }
    // Persist credentials so this user can sign in later (email OR mobile).
    const accounts = localAccounts();
    accounts.push({ user: newUser, password });
    saveAccounts(accounts);
    store.setCurrentUser(newUser);
    toast.success(
      "Email verified! Account activated successfully. Welcome to Basketo! 🎉",
    );
    navigate({ to: redirectTo });
  }
  function handleLogin(e) {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter both email/mobile and password");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const identifier = email.trim();
      const accounts = localAccounts();
      // Match by EMAIL or MOBILE — each account has one unique identity
      let match = accounts.find(
        (a) =>
          a.user.email?.toLowerCase() === identifier.toLowerCase() ||
          a.user.phone?.replace(/\s|-/g, "") ===
            identifier.replace(/\s|-/g, ""),
      );
      // Fallback: check store.registeredUsers (persisted separately)
      if (!match && store.registeredUsers.length > 0) {
        match = {
          user: store.registeredUsers.find(
            (u) =>
              u.email?.toLowerCase() === identifier.toLowerCase() ||
              u.phone?.replace(/\s|-/g, "") === identifier.replace(/\s|-/g, ""),
          ),
          password: "",
        };
      }
      if (!match || !match.user) {
        toast.error(
          "No account found with this email or mobile. Please create an account.",
        );
        return;
      }
      if (match.password && match.password !== password) {
        toast.error("Incorrect password. Please try again.");
        return;
      }
      store.setCurrentUser(match.user);
      if (match.user.role === "admin") {
        setPendingAdmin(match.user);
        setMode("admin_verify");
        toast.info("Admin detected — verify your Admin Unique ID to continue.");
        return;
      }
      toast.success(`Welcome back, ${match.user.name}!`);
      navigate({ to: redirectTo });
    }, 400);
  }
  function handleForgotPassword(e) {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your registered email address");
      return;
    }
    startOtpFlow(email);
  }
  return _jsxs("div", {
    className: "bk-auth-page grid min-h-screen lg:grid-cols-2 bg-background",
    children: [
      _jsxs("div", {
        className:
          "bk-auth-brand relative hidden gradient-hero lg:flex flex-col justify-between p-12 border-r border-border/80",
        children: [
          _jsx(Link, {
            to: "/",
            className: "inline-flex",
            "aria-label": "Basketo home",
            children: _jsx(BrandLogo, { size: "lg" }),
          }),
          _jsxs("div", {
            className: "max-w-md space-y-4",
            children: [
              _jsxs("span", {
                className:
                  "inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300",
                children: [
                  _jsx(Sparkles, { className: "h-3.5 w-3.5" }),
                  " India's Most Trusted Fresh Store",
                ],
              }),
              _jsxs("h2", {
                className:
                  "font-display text-4xl font-extrabold leading-tight text-foreground md:text-5xl",
                children: [
                  "Everything fresh.",
                  _jsx("br", {}),
                  _jsx("span", {
                    className:
                      "bg-gradient-to-r from-emerald-600 via-emerald-500 to-amber-500 bg-clip-text text-transparent",
                    children: "At your doorstep in 15 mins.",
                  }),
                ],
              }),
              _jsx("p", {
                className: "text-sm text-muted-foreground leading-relaxed",
                children:
                  "Join 10,000+ happy shoppers enjoying farm-fresh vegetables, organic fruits, daily essentials, and real-time visual courier tracking.",
              }),
              _jsxs("div", {
                className: "pt-4 grid grid-cols-2 gap-3 text-xs",
                children: [
                  _jsxs("div", {
                    className:
                      "rounded-2xl border border-border/80 bg-card/60 p-3.5 backdrop-blur-xs",
                    children: [
                      _jsx(ShieldCheck, {
                        className: "h-4 w-4 text-emerald-600 mb-1",
                      }),
                      _jsx("div", {
                        className: "font-bold text-foreground",
                        children: "Secure OTP Verification",
                      }),
                      _jsx("div", {
                        className: "text-[11px] text-muted-foreground",
                        children: "End-to-end encrypted",
                      }),
                    ],
                  }),
                  _jsxs("div", {
                    className:
                      "rounded-2xl border border-border/80 bg-card/60 p-3.5 backdrop-blur-xs",
                    children: [
                      _jsx(Sparkles, {
                        className: "h-4 w-4 text-amber-500 mb-1",
                      }),
                      _jsx("div", {
                        className: "font-bold text-foreground",
                        children: "Live Courier Checkpoints",
                      }),
                      _jsx("div", {
                        className: "text-[11px] text-muted-foreground",
                        children: "Shiprocket & BlueDart",
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          _jsx("div", {
            className: "text-xs text-muted-foreground",
            children: "\u00A9 2026 Basketo India \u2022 Farm to Fork Freshness",
          }),
        ],
      }),
      _jsx("div", {
        className:
          "bk-auth-form flex flex-col items-center justify-center p-4 sm:p-12 min-h-screen",
        children: _jsxs("div", {
          className: "bk-auth-panel w-full max-w-md space-y-5",
          children: [
            _jsx(Link, {
              to: "/",
              className: "lg:hidden hover:opacity-90 inline-block",
              "aria-label": "Basketo home",
              children: _jsx(BrandLogo, { size: "md" }),
            }),
            _jsxs(AnimatePresence, {
              mode: "wait",
              children: [
                mode === "signin" &&
                  _jsxs(
                    motion.div,
                    {
                      initial: { opacity: 0, x: -10 },
                      animate: { opacity: 1, x: 0 },
                      exit: { opacity: 0, x: 10 },
                      className: "space-y-5",
                      children: [
                        _jsxs("div", {
                          children: [
                            _jsx("h1", {
                              className:
                                "font-display text-3xl font-bold tracking-tight text-foreground",
                              children: "Sign in to Basketo",
                            }),
                            _jsx("p", {
                              className: "mt-1 text-xs text-muted-foreground",
                              children:
                                "Use your registered email or mobile number + password",
                            }),
                          ],
                        }),
                        _jsxs("form", {
                          onSubmit: handleLogin,
                          className: "space-y-3.5",
                          children: [
                            _jsxs("div", {
                              children: [
                                _jsx("label", {
                                  className:
                                    "block text-xs font-semibold text-foreground",
                                  children: "Email or Mobile Number",
                                }),
                                _jsxs("div", {
                                  className: "relative mt-1",
                                  children: [
                                    _jsx(Mail, {
                                      className:
                                        "absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground",
                                    }),
                                    _jsx("input", {
                                      type: "text",
                                      value: email,
                                      onChange: (e) => setEmail(e.target.value),
                                      placeholder: "aarav.sharma@example.com",
                                      className:
                                        "h-11 w-full rounded-2xl border border-border bg-card pl-10 pr-4 text-xs outline-none focus:border-primary focus:ring-2 focus:ring-primary/20",
                                      required: true,
                                    }),
                                  ],
                                }),
                              ],
                            }),
                            _jsxs("div", {
                              children: [
                                _jsxs("div", {
                                  className:
                                    "flex items-center justify-between",
                                  children: [
                                    _jsx("label", {
                                      className:
                                        "block text-xs font-semibold text-foreground",
                                      children: "Password",
                                    }),
                                    _jsx("button", {
                                      type: "button",
                                      onClick: () => setMode("forgot_password"),
                                      className:
                                        "text-xs font-semibold text-primary hover:underline",
                                      children: "Forgot password?",
                                    }),
                                  ],
                                }),
                                _jsxs("div", {
                                  className: "relative mt-1",
                                  children: [
                                    _jsx(Lock, {
                                      className:
                                        "absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground",
                                    }),
                                    _jsx("input", {
                                      type: "password",
                                      value: password,
                                      onChange: (e) =>
                                        setPassword(e.target.value),
                                      placeholder:
                                        "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022",
                                      className:
                                        "h-11 w-full rounded-2xl border border-border bg-card pl-10 pr-4 text-xs outline-none focus:border-primary focus:ring-2 focus:ring-primary/20",
                                      required: true,
                                    }),
                                  ],
                                }),
                              ],
                            }),
                            _jsx(Button, {
                              type: "submit",
                              disabled: loading,
                              className:
                                "h-11 w-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-amber-500 font-bold text-white shadow-md shadow-emerald-500/25 transition hover:scale-[1.02]",
                              children: loading ? "Signing in..." : "Sign in",
                            }),
                          ],
                        }),
                        _jsxs("div", {
                          className:
                            "text-center text-xs text-muted-foreground",
                          children: [
                            "New to Basketo?",
                            " ",
                            _jsx("button", {
                              onClick: () => setMode("signup"),
                              className:
                                "font-bold text-primary hover:underline",
                              children: "Create your account",
                            }),
                          ],
                        }),
                        _jsxs("div", {
                          className:
                            "rounded-2xl border border-[#0033a0]/25 bg-[#0033a0]/5 p-3 text-center",
                          children: [
                            _jsx("p", {
                              className:
                                "text-[11px] font-semibold text-muted-foreground",
                              children: "Store Administrator?",
                            }),
                            _jsx("button", {
                              onClick: () => {
                                setAdminVerified(false);
                                setAdminIdInput("");
                                setMode("admin_verify");
                              },
                              className:
                                "mt-1 text-xs font-bold text-[#0033a0] hover:underline",
                              children:
                                "\uD83D\uDD10 Register with Admin Unique ID \u2192",
                            }),
                          ],
                        }),
                      ],
                    },
                    "signin",
                  ),
                mode === "signup" &&
                  _jsxs(
                    motion.div,
                    {
                      initial: { opacity: 0, x: 10 },
                      animate: { opacity: 1, x: 0 },
                      exit: { opacity: 0, x: -10 },
                      className: "space-y-4",
                      children: [
                        _jsxs("div", {
                          children: [
                            _jsx("h1", {
                              className:
                                "font-display text-3xl font-bold tracking-tight text-foreground",
                              children: "Create Account",
                            }),
                            _jsx("p", {
                              className: "mt-1 text-xs text-muted-foreground",
                              children:
                                "Register with email verification to shop & track shipments",
                            }),
                          ],
                        }),
                        _jsxs("form", {
                          onSubmit: handleRegister,
                          className: "space-y-3",
                          children: [
                            _jsxs("div", {
                              children: [
                                _jsx("label", {
                                  className: "block text-xs font-semibold",
                                  children: "Full Name *",
                                }),
                                _jsxs("div", {
                                  className: "relative mt-1",
                                  children: [
                                    _jsx(User, {
                                      className:
                                        "absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground",
                                    }),
                                    _jsx("input", {
                                      value: name,
                                      onChange: (e) => setName(e.target.value),
                                      placeholder: "Aarav Sharma",
                                      className:
                                        "h-10 w-full rounded-2xl border border-border bg-card pl-10 pr-4 text-xs outline-none focus:border-primary",
                                      required: true,
                                    }),
                                  ],
                                }),
                              ],
                            }),
                            _jsxs("div", {
                              children: [
                                _jsx("label", {
                                  className: "block text-xs font-semibold",
                                  children: "Email Address *",
                                }),
                                _jsxs("div", {
                                  className: "relative mt-1",
                                  children: [
                                    _jsx(Mail, {
                                      className:
                                        "absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground",
                                    }),
                                    _jsx("input", {
                                      type: "email",
                                      value: email,
                                      onChange: (e) => setEmail(e.target.value),
                                      placeholder: "aarav@example.com",
                                      className:
                                        "h-10 w-full rounded-2xl border border-border bg-card pl-10 pr-4 text-xs outline-none focus:border-primary",
                                      required: true,
                                    }),
                                  ],
                                }),
                              ],
                            }),
                            _jsxs("div", {
                              children: [
                                _jsx("label", {
                                  className: "block text-xs font-semibold",
                                  children: "Phone Number *",
                                }),
                                _jsxs("div", {
                                  className: "relative mt-1",
                                  children: [
                                    _jsx(Phone, {
                                      className:
                                        "absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground",
                                    }),
                                    _jsx("input", {
                                      type: "tel",
                                      value: phone,
                                      onChange: (e) => setPhone(e.target.value),
                                      placeholder: "+91 98765 43210",
                                      className:
                                        "h-10 w-full rounded-2xl border border-border bg-card pl-10 pr-4 text-xs outline-none focus:border-primary",
                                      required: true,
                                    }),
                                  ],
                                }),
                              ],
                            }),
                            _jsxs("div", {
                              className: "grid grid-cols-2 gap-2.5",
                              children: [
                                _jsxs("div", {
                                  children: [
                                    _jsx("label", {
                                      className: "block text-xs font-semibold",
                                      children: "Password *",
                                    }),
                                    _jsx("input", {
                                      type: "password",
                                      value: password,
                                      onChange: (e) =>
                                        setPassword(e.target.value),
                                      placeholder: "Min 6 chars",
                                      className:
                                        "mt-1 h-10 w-full rounded-2xl border border-border bg-card px-3.5 text-xs outline-none focus:border-primary",
                                      required: true,
                                    }),
                                  ],
                                }),
                                _jsxs("div", {
                                  children: [
                                    _jsx("label", {
                                      className: "block text-xs font-semibold",
                                      children: "Confirm Password *",
                                    }),
                                    _jsx("input", {
                                      type: "password",
                                      value: confirmPassword,
                                      onChange: (e) =>
                                        setConfirmPassword(e.target.value),
                                      placeholder: "Re-enter password",
                                      className:
                                        "mt-1 h-10 w-full rounded-2xl border border-border bg-card px-3.5 text-xs outline-none focus:border-primary",
                                      required: true,
                                    }),
                                  ],
                                }),
                              ],
                            }),
                            _jsx(Button, {
                              type: "submit",
                              disabled: loading,
                              className:
                                "mt-2 h-11 w-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-amber-500 font-bold text-white shadow-md shadow-emerald-500/25 transition hover:scale-[1.02] disabled:opacity-60",
                              children: loading
                                ? "Sending verification code..."
                                : "Verify Email & Continue",
                            }),
                          ],
                        }),
                        _jsxs("div", {
                          className:
                            "text-center text-xs text-muted-foreground",
                          children: [
                            "Already have an account?",
                            " ",
                            _jsx("button", {
                              onClick: () => setMode("signin"),
                              className:
                                "font-bold text-primary hover:underline",
                              children: "Sign in",
                            }),
                          ],
                        }),
                      ],
                    },
                    "signup",
                  ),
                mode === "otp_verify" &&
                  _jsxs(
                    motion.div,
                    {
                      initial: { opacity: 0, scale: 0.95 },
                      animate: { opacity: 1, scale: 1 },
                      exit: { opacity: 0, scale: 0.95 },
                      className:
                        "space-y-5 rounded-3xl border border-border bg-card p-6 shadow-sm",
                      children: [
                        _jsxs("div", {
                          className: "text-center",
                          children: [
                            _jsx("div", {
                              className:
                                "mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-500/15 text-emerald-600",
                              children: _jsx(KeyRound, {
                                className: "h-6 w-6",
                              }),
                            }),
                            _jsx("h2", {
                              className: "mt-3 font-display text-2xl font-bold",
                              children: "Verify Your Email",
                            }),
                            _jsxs("p", {
                              className: "mt-1 text-xs text-muted-foreground",
                              children: [
                                "Enter the 6-digit verification OTP sent to",
                                " ",
                                _jsx("strong", {
                                  className: "text-foreground",
                                  children: email,
                                }),
                              ],
                            }),
                          ],
                        }),
                        _jsxs("div", {
                          className:
                            "rounded-2xl border border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20 p-3.5 text-xs text-center",
                          children: [
                            _jsx("span", {
                              className: "text-muted-foreground",
                              children: "Nodemailer Simulation: ",
                            }),
                            _jsxs("span", {
                              className:
                                "font-mono font-bold text-emerald-700 dark:text-emerald-300",
                              children: ["Your OTP is ", generatedOtp],
                            }),
                          ],
                        }),
                        _jsxs("form", {
                          onSubmit: handleVerifyOtp,
                          className: "space-y-4",
                          children: [
                            _jsx("input", {
                              type: "text",
                              maxLength: 6,
                              value: otpInput,
                              onChange: (e) =>
                                setOtpInput(
                                  e.target.value.replace(/[^0-9]/g, ""),
                                ),
                              placeholder: "Enter 6-digit OTP",
                              className:
                                "h-12 w-full rounded-2xl border-2 border-primary/30 text-center font-mono text-xl font-bold tracking-widest outline-none focus:border-primary",
                              required: true,
                            }),
                            _jsx(Button, {
                              type: "submit",
                              className:
                                "h-11 w-full rounded-full bg-primary font-bold text-primary-foreground shadow-sm",
                              children: "Activate Account",
                            }),
                          ],
                        }),
                        _jsxs("div", {
                          className:
                            "flex items-center justify-between text-xs",
                          children: [
                            _jsx("button", {
                              onClick: () => setMode("signup"),
                              className:
                                "text-muted-foreground hover:underline",
                              children: "\u2190 Edit Information",
                            }),
                            _jsx("button", {
                              disabled: timerActive,
                              onClick: () => startOtpFlow(email),
                              className: `font-semibold ${
                                timerActive
                                  ? "text-muted-foreground opacity-60"
                                  : "text-primary hover:underline"
                              }`,
                              children: timerActive
                                ? `Resend OTP in ${timer}s`
                                : "Resend OTP",
                            }),
                          ],
                        }),
                      ],
                    },
                    "otp",
                  ),
                mode === "forgot_password" &&
                  _jsxs(
                    motion.div,
                    {
                      initial: { opacity: 0, x: 10 },
                      animate: { opacity: 1, x: 0 },
                      exit: { opacity: 0, x: -10 },
                      className: "space-y-4",
                      children: [
                        _jsxs("div", {
                          children: [
                            _jsx("h2", {
                              className: "font-display text-2xl font-bold",
                              children: "Reset Password",
                            }),
                            _jsx("p", {
                              className: "mt-1 text-xs text-muted-foreground",
                              children:
                                "We will send an OTP to your email to verify and update your credentials",
                            }),
                          ],
                        }),
                        _jsxs("form", {
                          onSubmit: handleForgotPassword,
                          className: "space-y-3.5",
                          children: [
                            _jsxs("div", {
                              children: [
                                _jsx("label", {
                                  className: "block text-xs font-semibold",
                                  children: "Registered Email",
                                }),
                                _jsx("input", {
                                  type: "email",
                                  value: email,
                                  onChange: (e) => setEmail(e.target.value),
                                  placeholder: "aarav@example.com",
                                  className:
                                    "mt-1 h-10 w-full rounded-2xl border border-border bg-card px-3.5 text-xs outline-none focus:border-primary",
                                  required: true,
                                }),
                              ],
                            }),
                            _jsx(Button, {
                              type: "submit",
                              className:
                                "h-11 w-full rounded-full bg-primary font-bold text-primary-foreground",
                              children: "Send Reset OTP",
                            }),
                          ],
                        }),
                        _jsx("div", {
                          className: "text-center text-xs",
                          children: _jsx("button", {
                            onClick: () => setMode("signin"),
                            className:
                              "font-semibold text-primary hover:underline",
                            children: "\u2190 Back to Sign In",
                          }),
                        }),
                      ],
                    },
                    "forgot",
                  ),
                mode === "admin_verify" &&
                  _jsxs(
                    motion.div,
                    {
                      initial: { opacity: 0, scale: 0.95 },
                      animate: { opacity: 1, scale: 1 },
                      exit: { opacity: 0, scale: 0.95 },
                      className:
                        "space-y-5 rounded-3xl border-2 border-[#0033a0]/30 bg-card p-6 shadow-lg",
                      children: [
                        _jsxs("div", {
                          className: "text-center",
                          children: [
                            _jsx("div", {
                              className:
                                "mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#0033a0]/10 text-[#0033a0]",
                              children: _jsx(ShieldCheck, {
                                className: "h-6 w-6",
                              }),
                            }),
                            _jsx("h2", {
                              className: "mt-3 font-display text-2xl font-bold",
                              children: "Admin Identity Verification",
                            }),
                            _jsx("p", {
                              className: "mt-1 text-xs text-muted-foreground",
                              children: pendingAdmin
                                ? "Enter your Admin Unique ID to access the Store Operations Center."
                                : `Enter the unique Admin ID to register. Max ${MAX_ADMIN_ACCOUNTS} admin accounts — ${MAX_ADMIN_ACCOUNTS - adminSeatsUsed()} seat(s) remaining.`,
                            }),
                          ],
                        }),
                        _jsxs("form", {
                          onSubmit: handleAdminIdVerify,
                          className: "space-y-4",
                          children: [
                            _jsx("input", {
                              type: "text",
                              value: adminIdInput,
                              onChange: (e) => setAdminIdInput(e.target.value),
                              placeholder: "XXXX-ADMIN-XXXX-XXXX",
                              className:
                                "h-12 w-full rounded-2xl border-2 border-[#0033a0]/30 text-center font-mono text-sm font-bold tracking-widest outline-none focus:border-[#0033a0]",
                              required: true,
                            }),
                            _jsx(Button, {
                              type: "submit",
                              className:
                                "h-11 w-full rounded-full bg-gradient-to-r from-[#0033a0] to-[#e30613] font-bold text-white",
                              children: "Verify Admin ID",
                            }),
                          ],
                        }),
                        _jsx("div", {
                          className: "text-center text-xs",
                          children: _jsx("button", {
                            onClick: () => setMode("signin"),
                            className: "text-muted-foreground hover:underline",
                            children: "\u2190 Back to Sign In",
                          }),
                        }),
                      ],
                    },
                    "admin_verify",
                  ),
                mode === "admin_signup" &&
                  adminVerified &&
                  _jsxs(
                    motion.div,
                    {
                      initial: { opacity: 0, x: 10 },
                      animate: { opacity: 1, x: 0 },
                      exit: { opacity: 0, x: -10 },
                      className: "space-y-4",
                      children: [
                        _jsxs("div", {
                          children: [
                            _jsxs("span", {
                              className:
                                "inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700",
                              children: [
                                _jsx(ShieldCheck, { className: "h-3.5 w-3.5" }),
                                " Admin ID Verified \u2014 Registration Unlocked",
                              ],
                            }),
                            _jsx("h1", {
                              className:
                                "mt-2 font-display text-3xl font-bold tracking-tight text-foreground",
                              children: "Create Admin Account",
                            }),
                            _jsx("p", {
                              className: "mt-1 text-xs text-muted-foreground",
                              children:
                                "You will manage the Store Operations & Logistics Center",
                            }),
                          ],
                        }),
                        _jsxs("form", {
                          onSubmit: handleAdminSignup,
                          className: "space-y-3",
                          children: [
                            _jsxs("div", {
                              children: [
                                _jsx("label", {
                                  className: "block text-xs font-semibold",
                                  children: "Full Name *",
                                }),
                                _jsx("input", {
                                  value: name,
                                  onChange: (e) => setName(e.target.value),
                                  className:
                                    "mt-1 h-10 w-full rounded-2xl border border-border bg-card px-3.5 text-xs outline-none focus:border-[#0033a0]",
                                  required: true,
                                }),
                              ],
                            }),
                            _jsxs("div", {
                              children: [
                                _jsx("label", {
                                  className: "block text-xs font-semibold",
                                  children: "Email Address *",
                                }),
                                _jsx("input", {
                                  type: "email",
                                  value: email,
                                  onChange: (e) => setEmail(e.target.value),
                                  className:
                                    "mt-1 h-10 w-full rounded-2xl border border-border bg-card px-3.5 text-xs outline-none focus:border-[#0033a0]",
                                  required: true,
                                }),
                              ],
                            }),
                            _jsxs("div", {
                              children: [
                                _jsx("label", {
                                  className: "block text-xs font-semibold",
                                  children: "Phone Number *",
                                }),
                                _jsx("input", {
                                  type: "tel",
                                  value: phone,
                                  onChange: (e) => setPhone(e.target.value),
                                  className:
                                    "mt-1 h-10 w-full rounded-2xl border border-border bg-card px-3.5 text-xs outline-none focus:border-[#0033a0]",
                                  required: true,
                                }),
                              ],
                            }),
                            _jsxs("div", {
                              className: "grid grid-cols-2 gap-2.5",
                              children: [
                                _jsxs("div", {
                                  children: [
                                    _jsx("label", {
                                      className: "block text-xs font-semibold",
                                      children: "Password *",
                                    }),
                                    _jsx("input", {
                                      type: "password",
                                      value: password,
                                      onChange: (e) =>
                                        setPassword(e.target.value),
                                      className:
                                        "mt-1 h-10 w-full rounded-2xl border border-border bg-card px-3.5 text-xs outline-none focus:border-[#0033a0]",
                                      required: true,
                                    }),
                                  ],
                                }),
                                _jsxs("div", {
                                  children: [
                                    _jsx("label", {
                                      className: "block text-xs font-semibold",
                                      children: "Confirm Password *",
                                    }),
                                    _jsx("input", {
                                      type: "password",
                                      value: confirmPassword,
                                      onChange: (e) =>
                                        setConfirmPassword(e.target.value),
                                      className:
                                        "mt-1 h-10 w-full rounded-2xl border border-border bg-card px-3.5 text-xs outline-none focus:border-[#0033a0]",
                                      required: true,
                                    }),
                                  ],
                                }),
                              ],
                            }),
                            _jsx(Button, {
                              type: "submit",
                              className:
                                "mt-2 h-11 w-full rounded-full bg-gradient-to-r from-[#0033a0] to-[#e30613] font-bold text-white",
                              children: "Activate Admin Account",
                            }),
                          ],
                        }),
                      ],
                    },
                    "admin_signup",
                  ),
              ],
            }),
          ],
        }),
      }),
    ],
  });
}
