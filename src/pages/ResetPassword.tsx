import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Eye, EyeOff, CheckCircle2, ShieldEllipsis, AlertCircle } from "lucide-react";
import { updatePassword } from "@/lib/supabase-compat/auth";
import { supabase } from "@/lib/supabase-compat/app";
import { detectPortal, resellerPath, adminPath } from "@/lib/subdomain";
import { toast } from "sonner";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [hasSession, setHasSession] = useState<boolean | null>(null);
  const navigate = useNavigate();
  const portal = detectPortal();

  useEffect(() => {
    // Check if the user is authenticated (meaning Supabase has verified the hash fragment from the email link)
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      console.log("[RESET_PASSWORD] Checking session status:", !!session);
      setHasSession(!!session);
    };
    checkSession();

    // Also listen to auth changes in case tokens are processed after a brief delay
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setHasSession(true);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!password) {
      setError("Please enter a new password.");
      return;
    }

    if (password.length < 6) {
      setError("Your password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await updatePassword(password);
      setSuccess(true);
      toast.success("Password updated successfully!");
      
      // Determine user role to route them beautifully after reset
      const { data: { session } } = await supabase.auth.getSession();
      const role = session?.user?.app_metadata?.role || "";
      
      setTimeout(() => {
        if (role === "admin" || role === "owner" || role === "staff") {
          navigate(adminPath("/admin/dashboard"));
        } else if (role === "reseller") {
          navigate(resellerPath("/reseller/dashboard"));
        } else {
          // Fallback based on subdomain/portal detection
          if (portal === "admin") {
            navigate(adminPath("/admin/dashboard"));
          } else if (portal === "reseller") {
            navigate(resellerPath("/reseller/dashboard"));
          } else {
            navigate("/");
          }
        }
      }, 3000);
    } catch (err) {
      console.error("[RESET_PASSWORD] Failed to update password:", err);
      const message = err instanceof Error ? err.message : "Failed to update your password. Please try requesting a new reset link.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#090b11] text-white p-4 font-sans relative overflow-hidden">
      {/* Abstract premium ambient background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#00AAFF]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10 animate-fade-in">
        <Card className="border border-white/10 bg-[#121620]/90 backdrop-blur-xl shadow-2xl overflow-hidden rounded-2xl">
          <div className="h-2 bg-gradient-to-r from-[#00AAFF] to-primary w-full" />
          
          <CardHeader className="space-y-2 pt-8 pb-5 text-center">
            <div className="flex justify-center mb-2">
              <div className="h-12 w-12 rounded-2xl bg-[#00AAFF]/20 border border-[#00AAFF]/30 flex items-center justify-center text-[#00AAFF] animate-pulse">
                <ShieldEllipsis className="h-6 w-6" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold tracking-tight text-white">Reset Your Password</CardTitle>
            <CardDescription className="text-white/60 text-sm">
              Enter your secure new password credentials to finalize system upgrades.
            </CardDescription>
          </CardHeader>

          <CardContent className="px-6 py-4">
            {success ? (
              <div className="flex flex-col items-center justify-center py-6 text-center space-y-4">
                <div className="h-14 w-14 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-lg font-bold text-emerald-400">Security Update Complete!</h4>
                  <p className="text-xs text-white/60 max-w-xs leading-relaxed">
                    Your upgraded system access credentials are saved. Redirecting to your dashboard...
                  </p>
                </div>
              </div>
            ) : hasSession === false ? (
              <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive-foreground text-center space-y-3">
                <div className="flex justify-center">
                  <AlertCircle className="h-8 w-8 text-destructive animate-bounce" />
                </div>
                <h4 className="font-bold text-sm text-red-400">Authentication Link Expired</h4>
                <p className="text-xs text-white/60 leading-relaxed">
                  This reset link is either invalid or expired. Please return to the login page and enter your email again to receive a fresh secure password reset link.
                </p>
              </div>
            ) : (
              <form onSubmit={handleResetSubmit} className="space-y-4">
                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex gap-2 items-start text-red-200">
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                    <p className="text-xs leading-relaxed">{error}</p>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="password font-semibold text-white/70">New Password</Label>
                  <div className="relative flex items-center border border-white/10 rounded-xl px-4 py-3 bg-white/5 focus-within:ring-2 focus-within:ring-[#00AAFF]/50 transition-all">
                    <Lock className="h-4 w-4 text-white/40 shrink-0 mr-3" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="bg-transparent border-0 p-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0 text-white placeholder-white/20 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-white/40 hover:text-white/70 transition-colors shrink-0 ml-2"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="confirmPassword font-semibold text-white/70">Confirm Password</Label>
                  <div className="relative flex items-center border border-white/10 rounded-xl px-4 py-3 bg-white/5 focus-within:ring-2 focus-within:ring-[#00AAFF]/50 transition-all">
                    <Lock className="h-4 w-4 text-white/40 shrink-0 mr-3" />
                    <Input
                      id="confirmPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="bg-transparent border-0 p-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0 text-white placeholder-white/20 text-sm"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 h-11 bg-gradient-to-r from-[#00AAFF] to-primary text-white font-bold rounded-xl hover:opacity-90 active:scale-[98%] transition-all"
                >
                  {loading ? "Updating Credentials..." : "Save Password & Log In"}
                </Button>
              </form>
            )}
          </CardContent>

          <CardFooter className="py-4 border-t border-white/5 bg-white/[0.01] flex justify-center">
            <p className="text-[10px] text-white/30 font-mono">
              Secure Auth Node • Domain SSL Protected
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
