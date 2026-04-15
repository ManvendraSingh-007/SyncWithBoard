"use client";

import { useState, useEffect } from "react";
import { 
  User, 
  Lock, 
  Bell, 
  Shield, 
  LogOut, 
  Trash2,
  Check,
  ChevronRight
} from "lucide-react";
import { apiFetch } from "@/lib/api";

type UserData = {
  user_id: number;
  username: string;
  email: string;
};

export default function SettingsPage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("profile");
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    async function loadUser() {
      try {
        const response = await apiFetch("/auth/me");
        const data = await response.json();
        if (response.ok) setUser(data.user);
      } catch (err) {
        console.error("Failed to load user settings", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadUser();
  }, []);

  const handleSave = () => {
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
      setIsSaving(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 8000);
  };

  const menuItems = [
    { id: "profile", label: "Profile", icon: <User className="h-4 w-4" /> },
    { id: "security", label: "Security", icon: <Lock className="h-4 w-4" /> },
    { id: "notifications", label: "Notifications", icon: <Bell className="h-4 w-4" /> },
    { id: "privacy", label: "Privacy", icon: <Shield className="h-4 w-4" /> },
  ];

  return (
    <div className="p-6 sm:p-10 max-w-5xl mx-auto pb-24 lg:pb-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Settings</h1>
        <p className="text-sm text-slate-500 mt-1">Manage your account preferences and security settings.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-10">
        {/* Sidebar Nav */}
        <aside className="space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-xl transition ${
                activeTab === item.id 
                  ? "bg-blue-50 text-blue-600" 
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
          <div className="pt-4 mt-4 border-t border-slate-100">
            <button className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-rose-600 rounded-xl hover:bg-rose-50 transition">
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Content Area */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          {activeTab === "profile" && (
            <div className="divide-y divide-slate-100">
              <div className="p-6 sm:p-8">
                <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-6">Profile Information</h3>
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="h-16 w-16 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-center text-xl font-bold text-blue-600">
                      {user?.username?.slice(0, 2).toUpperCase() || "U"}
                    </div>
                    <div>
                      <button className="text-xs font-semibold text-blue-600 hover:text-blue-700">Change Avatar</button>
                      <p className="text-xs text-slate-400 mt-1">JPG, GIF or PNG. Max size of 800K.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Username</label>
                      <input 
                        type="text" 
                        defaultValue={user?.username}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none transition"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Email Address</label>
                      <input 
                        type="email" 
                        defaultValue={user?.email}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50 text-slate-500 outline-none transition cursor-not-allowed"
                        disabled
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-6">Application Preferences</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:border-slate-200 transition">
                    <div>
                      <p className="text-sm font-medium text-slate-900">Auto-save interval</p>
                      <p className="text-xs text-slate-500">Save changes every 5 seconds of inactivity.</p>
                    </div>
                    <select className="bg-transparent text-sm font-semibold text-blue-600 outline-none border-0">
                      <option>5 seconds</option>
                      <option>10 seconds</option>
                      <option>Manual only</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:border-slate-200 transition">
                    <div>
                      <p className="text-sm font-medium text-slate-900">Compact Mode</p>
                      <p className="text-xs text-slate-500">Reduce padding in the dashboard list view.</p>
                    </div>
                    <div className="h-5 w-9 rounded-full bg-slate-200 relative cursor-pointer">
                      <div className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8 bg-slate-50/50 flex items-center justify-between">
                <div>
                  {showSuccess && (
                    <div className="flex items-center gap-2 text-emerald-600 text-xs font-bold">
                      <Check className="h-3 w-3" />
                      Changes saved successfully
                    </div>
                  )}
                </div>
                <button 
                  onClick={handleSave}
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold transition hover:bg-blue-700 disabled:bg-blue-400"
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="p-6 sm:p-8 space-y-8">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-6">Security Settings</h3>
                <div className="space-y-4">
                  <div className="p-4 rounded-xl border border-slate-200 flex items-center justify-between hover:bg-slate-50 cursor-pointer group transition">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500"><Lock className="h-5 w-5" /></div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">Change Password</p>
                        <p className="text-xs text-slate-500">Last changed 3 months ago</p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-slate-600 transition" />
                  </div>
                  <div className="p-4 rounded-xl border border-slate-200 flex items-center justify-between hover:bg-slate-50 cursor-pointer group transition">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500"><Shield className="h-5 w-5" /></div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">Two-factor Authentication</p>
                        <p className="text-xs text-slate-500">Add an extra layer of security to your account</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded bg-slate-100 text-slate-500">Coming Soon</span>
                  </div>
                </div>
              </div>

              <div className="pt-8 border-t border-slate-100">
                <h3 className="text-sm font-semibold text-rose-600 uppercase tracking-wider mb-4">Danger Zone</h3>
                <div className="p-4 rounded-xl border border-rose-100 bg-rose-50/30 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Delete Account</p>
                    <p className="text-xs text-slate-500 mt-1">Once you delete your account, all your boards will be gone forever.</p>
                  </div>
                  <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-rose-200 bg-white text-rose-600 text-xs font-bold hover:bg-rose-50 transition">
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Account
                  </button>
                </div>
              </div>
            </div>
          )}

          {(activeTab === "notifications" || activeTab === "privacy") && (
             <div className="p-12 text-center">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-300 mb-4">
                  {menuItems.find(i => i.id === activeTab)?.icon}
                </div>
                <h3 className="text-sm font-semibold text-slate-900">Feature Coming Soon</h3>
                <p className="text-xs text-slate-500 mt-1">We are still working on these settings. Stay tuned!</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
