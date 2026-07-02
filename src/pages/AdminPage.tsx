import React, { useState, useEffect, useCallback } from "react";
import { Layout } from "@/components/Layout";
import { KeyRound, ShieldAlert, FileText, Lock, User, Save, RefreshCw } from "lucide-react";
import { toast } from "sonner";

export function AdminPage() {
  const [token, setToken] = useState<string | null>(localStorage.getItem("wobb_admin_token"));
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Dashboard settings state
  const [newPassword, setNewPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [envContent, setEnvContent] = useState("");
  const [loadingEnv, setLoadingEnv] = useState(false);
  const [savingEnv, setSavingEnv] = useState(false);

  const baseApi = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const handleLogout = useCallback(() => {
    localStorage.removeItem("wobb_admin_token");
    setToken(null);
    toast.info("Logged out of Admin Portal.");
  }, []);

  const fetchEnv = useCallback(async () => {
    if (!token) return;
    setLoadingEnv(true);
    try {
      const res = await fetch(`${baseApi}/api/admin/env`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setEnvContent(data.content);
      } else {
        toast.error(data.message || "Failed to load environment variables.");
        if (res.status === 401 || res.status === 403) {
          handleLogout();
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Could not fetch server .env file.");
    } finally {
      setLoadingEnv(false);
    }
  }, [token, baseApi, handleLogout]);

  // Fetch server config once admin is authenticated
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchEnv();
  }, [fetchEnv]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`${baseApi}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        localStorage.setItem("wobb_admin_token", data.token);
        setToken(data.token);
        toast.success("Welcome back, Administrator.");
        setPassword("");
        setUsername("");
      } else {
        toast.error(data.message || "Invalid credentials.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Connection to admin server failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 4) {
      toast.error("Password must be at least 4 characters long.");
      return;
    }

    setChangingPassword(true);
    try {
      const res = await fetch(`${baseApi}/api/admin/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ newPassword }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        toast.success("Admin password changed successfully!");
        setNewPassword("");
      } else {
        toast.error(data.message || "Failed to update password.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Connection error during password change.");
    } finally {
      setChangingPassword(false);
    }
  };

  const handleSaveEnv = async () => {
    setSavingEnv(true);
    try {
      const res = await fetch(`${baseApi}/api/admin/env`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: envContent }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        toast.success("Server environment config saved successfully.");
      } else {
        toast.error(data.message || "Failed to save variables.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Connection error while saving config.");
    } finally {
      setSavingEnv(false);
    }
  };

  return (
    <Layout title="Admin Control Center">
      {!token ? (
        // Credentials validation form
        <div className="max-w-md w-full mx-auto my-12 animate-scale-in">
          <div className="glass rounded-3xl p-6 md:p-8 border border-white/20 dark:border-gray-800/40 relative overflow-hidden shadow-xl text-left">
            
            <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="text-center mb-6">
              <div className="w-12 h-12 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-red-100 dark:border-red-900/30">
                <ShieldAlert className="w-6 h-6 animate-gentle-pulse" />
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 dark:text-white leading-tight">
                Secure Admin Access
              </h2>
              <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 mt-1">
                Authorized operators only
              </p>
            </div>

            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div className="focus-ring rounded-xl">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 pl-1">
                  Operator Username
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. admin"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-950/50 text-sm font-medium focus:outline-none focus:ring-0 transition-all dark:text-white"
                  />
                </div>
              </div>

              <div className="focus-ring rounded-xl">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 pl-1">
                  Security Passphrase
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-950/50 text-sm font-medium focus:outline-none focus:ring-0 transition-all dark:text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-bold text-sm shadow-md shadow-red-600/10 hover:shadow-red-600/25 transition-all flex items-center justify-center gap-2 mt-2 cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Authenticate"
                )}
              </button>
            </form>
          </div>
        </div>
      ) : (
        // Logged-in controller center dashboard
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start w-full animate-scale-in">
          
          {/* Controls section */}
          <div className="flex flex-col gap-6 w-full text-left">
            <div className="glass rounded-3xl p-6 flex flex-col gap-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
              
              <div>
                <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-2">
                  <ShieldAlert className="w-4.5 h-4.5 text-red-500" />
                  Session Operator
                </h3>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                  Status: Connected
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="w-full py-2.5 rounded-xl bg-gray-150 hover:bg-red-55 dark:bg-gray-850 dark:text-gray-300 dark:hover:bg-red-950/20 text-xs font-bold transition-all duration-200 cursor-pointer"
              >
                Terminate Session
              </button>
            </div>

            {/* Change credentials panel */}
            <div className="glass rounded-3xl p-6 flex flex-col gap-4 text-left relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/5 rounded-full blur-2xl pointer-events-none" />
              
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-2">
                <KeyRound className="w-4.5 h-4.5 text-indigo-500" />
                Change Password
              </h3>

              <form onSubmit={handleChangePassword} className="flex flex-col gap-4 mt-2">
                <div className="focus-ring rounded-xl">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    New Passphrase
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="e.g. admin9876"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-950/50 text-xs font-medium focus:outline-none focus:ring-0 transition-all dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={changingPassword}
                  className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {changingPassword ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "Save Password"
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Config file editor section */}
          <div className="lg:col-span-2 flex flex-col gap-6 w-full text-left">
            <div className="glass rounded-3xl p-6 md:p-8 flex flex-col gap-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-green-500/5 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex justify-between items-center flex-wrap gap-4">
                <div>
                  <h3 className="font-extrabold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-500" />
                    Server Configuration (.env)
                  </h3>
                  <span className="text-xs text-gray-400 dark:text-gray-500 mt-1 block">
                    Manage active environment variables on disk
                  </span>
                </div>
                
                <button
                  onClick={fetchEnv}
                  disabled={loadingEnv}
                  className="p-2 rounded-xl hover:bg-gray-105 dark:hover:bg-gray-805 text-gray-400 hover:text-gray-650 dark:hover:text-gray-300 transition-colors cursor-pointer"
                  title="Reload configuration"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingEnv ? "animate-spin" : ""}`} />
                </button>
              </div>

              {loadingEnv ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin mb-3" />
                  <span className="text-xs text-gray-400 font-semibold">Loading server configs...</span>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <textarea
                    value={envContent}
                    onChange={(e) => setEnvContent(e.target.value)}
                    className="w-full h-96 p-4 rounded-2xl border border-gray-200 dark:border-gray-850 bg-gray-50/50 dark:bg-gray-950/30 text-xs font-mono focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all dark:text-white outline-none leading-relaxed resize-none"
                    placeholder="KEY=VALUE"
                  />

                  <div className="flex justify-end mt-2">
                    <button
                      onClick={handleSaveEnv}
                      disabled={savingEnv}
                      className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
                    >
                      {savingEnv ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          <span>Save Environment Config</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      )}
    </Layout>
  );
}
export default AdminPage;
