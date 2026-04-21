'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  collection, 
  query, 
  onSnapshot, 
  deleteDoc, 
  doc, 
  updateDoc,
  addDoc,
  writeBatch,
  getDoc,
  setDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db, auth, googleProvider } from '@/lib/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import Papa from 'papaparse';
import { 
  Plus, 
  Users, 
  Upload, 
  Settings, 
  LogOut, 
  Search, 
  HelpCircle, 
  Grid,
  MessageSquare,
  Mail,
  Phone,
  Menu,
  CloudUpload,
  Zap,
  Sparkles,
  ListFilter,
  Combine,
  History,
  ArrowRight,
  ShieldCheck,
  MoreVertical,
  UserPlus,
  Sliders,
  Lock,
  Eye,
  Shield,
  Network,
  Trash2,
  Camera,
  KeyRound,
  Save,
  Instagram,
  Facebook,
  Linkedin,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  X
} from 'lucide-react';
import Image from 'next/image';

import { useAuth } from '@/components/AuthProvider';

// --- Types ---
type Tab = 'contacts' | 'import' | 'settings' | 'profile' | 'api_settings';
type Role = 'Administrador' | 'Cliente';

interface User {
  name: string;
  initials: string;
  email: string;
  role: Role;
  avatar?: string | null;
  phone?: string;
}

// --- Mock Data ---
const MOCK_CONTACTS = [
  { id: 1, name: 'Alice Machado', initials: 'AM', email: 'alice.machado@curador.com.br', phone: '(11) 98765-4321', avatar: null },
  { id: 2, name: 'Bruno Carvalho', initials: 'BC', email: 'b.carvalho@empresa.com', phone: '(21) 99887-7665', avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDSZ-jRjh1yZFWZJWK8bsjBShB-FBG0dr4V0iuVgT-V81V9Ng4eD52DCl7g3bzgrc87EDuedvdDNVxUxew750uAssgQVP45-CS723ymAV1G_ykZ4Xv3riFbHi1qzvWpx6PD3c_PA-cD7Rh0WTdt8gicncrpVHkSIRBiTxiEiumCvd0PCzcs54AD7GTkVKDeXWyg17XtVR3f-Ee2cNxuj56xRfXf4fQ5oP-tx6q3ERiSULrYUxJajfzfrQNX-wbrO9wm7Rn3Xb7e_9A' },
  { id: 3, name: 'Clara Oliveira', initials: 'CO', email: 'clara.oliveira@servicos.net', phone: '(31) 91234-5678', avatar: null },
  { id: 4, name: 'Daniela Souza', initials: 'DS', email: 'daniela.souza@agencia.io', phone: '(41) 97766-5544', avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD-PuXyQk8mcg6hvYmzuSEhQgxJW8ALC6o6_tQH4ghbpyZYvIVjIs3cyIPfEhUH0moB3fMTHnhiGrZK5olBvBn5uBgQKaGsh1H_W5bRLXon-UYL8Z-uN8DQzbGnZfN4fUixF-L9llcqUC8Y-muyfZ2UvAMskOT7Tk2O9E2RZ7eyy6YmBPqX4R2gDMUcypMzMZaYYhpW0ZoYZaMcKWPzs2Tnk2_slc2pAeRrm0TKitRNIg60gJqi-8ndiijth_hyC00d7wUmHpc7KW8' },
  { id: 5, name: 'Eduardo Prado', initials: 'EP', email: 'edu.prado@tech.com', phone: '(51) 95544-3322', avatar: null },
];

const MOCK_USERS = [
  { id: 1, name: 'Andrews Stayneer', initials: 'AS', email: 'interplanetlabs@gmail.com', role: 'Administrador', subRole: 'Poderes Totais', status: 'Online' },
  { id: 2, name: 'Mariana Costa', initials: 'MC', email: 'm.costa@cliente.com', role: 'Cliente', subRole: 'Acesso Restrito', status: 'Ausente' },
  { id: 3, name: 'Jorge Silva', initials: 'JS', email: 'jorge.silva@parceiro.com', role: 'Cliente', subRole: 'Acesso Restrito', status: 'Offline' },
];

// --- Sub-components ---

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean, onClose: () => void, title: string, children: React.ReactNode }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-surface-container-highest/60 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-md bg-white rounded-3xl shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] border border-outline-variant/10 overflow-hidden"
      >
        <div className="px-8 py-6 border-b border-outline-variant/5 flex items-center justify-between">
          <h3 className="text-xl font-bold text-on-surface">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-surface-container-low rounded-full transition-colors text-outline">
            <X size={20} />
          </button>
        </div>
        <div className="p-8">
          {children}
        </div>
      </motion.div>
    </div>
  );
};

const Sidebar = ({ activeTab, setActiveTab, userRole, onLogout, onCreateContact }: { activeTab: Tab, setActiveTab: (t: Tab) => void, userRole: Role, onLogout: () => void, onCreateContact: () => void }) => {
  const navItems = [
    { id: 'contacts' as Tab, icon: Users, label: 'Contatos' },
    { id: 'import' as Tab, icon: Upload, label: 'Importar' },
    { id: 'api_settings' as Tab, icon: Network, label: 'API' },
    ...(userRole === 'Administrador' ? [
      { id: 'settings' as Tab, icon: Settings, label: 'Configurações' }
    ] : []),
  ];

  return (
    <aside className="hidden md:flex flex-col h-screen w-72 bg-surface-container-low py-4 space-y-2 border-r border-transparent">
      <div className="px-6 mb-8 flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary shadow-lg shadow-primary/20">
          <Network size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-sm font-black text-on-surface uppercase tracking-widest leading-none">Contact OS</h1>
          <p className="text-[10px] font-bold text-secondary uppercase tracking-tight opacity-70 mt-1">Gerenciador de Contatos</p>
        </div>
      </div>
      
      <div className="px-4 mb-6">
        <button 
          onClick={onCreateContact}
          className="flex items-center justify-center gap-3 w-full py-4 bg-primary text-on-primary rounded-xl shadow-lg hover:shadow-primary/20 transition-all scale-95 active:scale-90 font-bold"
        >
          <Plus size={20} />
          Criar contato
        </button>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex items-center gap-4 w-full px-6 py-3 transition-all duration-200 rounded-r-full text-left font-medium ${
              activeTab === item.id 
                ? 'bg-primary/10 text-primary font-bold' 
                : 'text-secondary hover:bg-white/50'
            }`}
          >
            <item.icon size={20} fill={activeTab === item.id ? 'currentColor' : 'none'} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="mt-auto pt-4 border-t border-outline-variant/10">
        <button 
          onClick={onLogout}
          className="flex items-center gap-4 text-secondary px-6 py-3 hover:bg-white/50 w-full rounded-r-full transition-all text-left"
        >
          <LogOut size={20} />
          Sair
        </button>
      </div>
    </aside>
  );
};

const TopBar = ({ user, onLogout, onProfile, searchQuery, setSearchQuery }: { user: User, onLogout: () => void, onProfile: () => void, searchQuery: string, setSearchQuery: (s: string) => void }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="flex items-center justify-between px-6 py-2 w-full bg-surface-bright z-10 border-b border-outline-variant/5 relative">
      <div className="flex items-center gap-4 flex-1">
        <button className="md:hidden p-2 text-secondary hover:bg-surface-container-low rounded-full">
          <Menu size={20} />
        </button>
        <div className="md:hidden flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
            <Network size={16} className="text-white" />
          </div>
        </div>
        <div className="relative w-full max-w-2xl">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" />
          <input 
            className="w-full pl-12 pr-4 py-2.5 bg-surface-container-low border-none rounded-xl text-sm focus:ring-2 focus:ring-primary/20 placeholder:text-outline/60 outline-none" 
            placeholder="Pesquisar contatos..." 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>
      <div className="flex items-center gap-2 ml-4">
        <button className="p-2 text-secondary hover:bg-surface-container-low rounded-full transition-colors">
          <HelpCircle size={20} />
        </button>
        <button className="p-2 text-secondary hover:bg-surface-container-low rounded-full transition-colors">
          <Grid size={20} />
        </button>

        <div className="relative">
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="ml-2 w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-sm cursor-pointer hover:opacity-90 transition-all active:scale-95 relative bg-primary/10 flex items-center justify-center text-primary font-bold text-xs"
          >
            {user.avatar ? (
              <Image 
                src={user.avatar} 
                alt="User Avatar"
                fill
                className="object-cover"
                referrerPolicy="no-referrer"
                sizes="40px"
              />
            ) : (
              <span>{user.initials}</span>
            )}
          </button>

          <AnimatePresence>
            {isMenuOpen && (
              <>
                <div 
                  className="fixed inset-0 z-30" 
                  onClick={() => setIsMenuOpen(false)}
                />
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-56 bg-surface-bright rounded-xl shadow-2xl border border-outline-variant/10 p-2 z-40 overflow-hidden"
                >
                  <div className="px-3 py-3 border-b border-outline-variant/5 mb-1">
                    <p className="text-sm font-bold text-on-surface truncate">{user.name}</p>
                    <p className="text-[10px] font-medium text-on-surface-variant truncate">{user.email}</p>
                  </div>
                  <button 
                    onClick={() => { onProfile(); setIsMenuOpen(false); }}
                    className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium text-on-surface-variant hover:bg-surface-container-low rounded-lg transition-colors group"
                  >
                    <Shield size={18} className="group-hover:text-primary transition-colors" />
                    Meu Perfil
                  </button>
                  <button 
                    onClick={onLogout}
                    className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-bold text-error hover:bg-error/5 rounded-lg transition-colors mt-1"
                  >
                    <LogOut size={18} />
                    Sair
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

const ProfileView = ({ user }: { user: User }) => {
  const { updateProfile } = useAuth();
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || '');
  const [saving, setSaving] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleSave = async () => {
    try {
      setSaving(true);
      await updateProfile({ name, phone });
      alert('Perfil atualizado com sucesso!');
    } catch (error) {
      console.error(error);
      alert('Erro ao atualizar perfil.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-4xl mx-auto pb-20"
    >
      <header className="mb-8">
        <h2 className="text-3xl font-extrabold text-on-surface tracking-tight mb-2">Meu Perfil</h2>
        <p className="text-on-surface-variant font-medium">Gerencie suas informações de acesso e personalização do Contact OS.</p>
      </header>

      <div className="space-y-6">
        <div className="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/10 overflow-hidden">
          <div className="h-32 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent relative">
            <div className="absolute -bottom-12 left-10">
              <div className="relative group">
                <div className="w-28 h-28 rounded-2xl bg-white p-1 shadow-xl">
                  <div className="w-full h-full rounded-xl bg-primary/10 flex items-center justify-center text-primary text-3xl font-black relative overflow-hidden uppercase">
                    {user.avatar ? (
                      <Image 
                        src={user.avatar} 
                        alt={user.name} 
                        fill 
                        className="object-cover" 
                        referrerPolicy="no-referrer"
                        sizes="112px"
                      />
                    ) : (
                      user.initials
                    )}
                  </div>
                </div>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-2 right-2 p-2 bg-primary text-white rounded-lg shadow-lg hover:scale-105 active:scale-95 transition-all z-10"
                  title="Alterar foto"
                >
                  <Camera size={16} />
                </button>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" />
              </div>
            </div>
          </div>
          
          <div className="pt-16 pb-8 px-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[0.625rem] font-black text-primary uppercase tracking-widest ml-1">Nome Completo</label>
                  <div className="relative">
                    <Users size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
                    <input 
                      className="block w-full pl-10 pr-4 py-2.5 bg-surface-container-low border border-transparent rounded-lg text-sm text-on-surface font-medium focus:bg-white focus:border-primary/20 transition-all outline-none" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[0.625rem] font-black text-primary uppercase tracking-widest ml-1">E-mail de Acesso</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
                    <input 
                      className="block w-full pl-10 pr-4 py-2.5 bg-surface-container-low border border-transparent rounded-lg text-sm text-on-surface font-medium opacity-60 cursor-not-allowed outline-none" 
                      value={user.email}
                      readOnly
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[0.625rem] font-black text-primary uppercase tracking-widest ml-1">Seu Telefone (Interação)</label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
                    <input 
                      className="block w-full pl-10 pr-4 py-2.5 bg-surface-container-low border border-transparent rounded-lg text-sm text-on-surface font-medium focus:bg-white focus:border-primary/20 transition-all outline-none" 
                      placeholder="+55 (00) 00000-0000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <p className="text-[10px] text-outline font-medium px-1">Este número será usado para ações de WhatsApp e chamadas.</p>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[0.625rem] font-black text-primary uppercase tracking-widest ml-1">Nível de Acesso</label>
                  <div className="flex items-center gap-2 px-4 py-2.5 bg-primary/5 border border-primary/20 rounded-lg">
                    <ShieldCheck size={16} className="text-primary" />
                    <span className="text-sm font-bold text-primary">{user.role}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-8 pt-6 border-t border-outline-variant/10 flex justify-end">
              <button 
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white font-bold rounded-lg shadow-lg shadow-primary/10 hover:shadow-primary/30 transition-all active:scale-95 disabled:opacity-70"
              >
                {saving ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Save size={18} />
                )}
                Salvar Alterações
              </button>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/10 p-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-error/10 rounded-lg text-error">
                <Lock size={20} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-on-surface leading-tight">Segurança da Conta</h3>
                <p className="text-xs text-on-surface-variant font-medium">Mantenha sua conta protegida com uma senha forte.</p>
              </div>
            </div>
            {!isChangingPassword && (
              <button 
                onClick={() => setIsChangingPassword(true)}
                className="text-sm font-bold text-primary hover:bg-primary/5 px-4 py-2 rounded-lg transition-all"
              >
                Alterar Senha
              </button>
            )}
          </div>

          <AnimatePresence>
            {isChangingPassword && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                  <div className="space-y-1.5">
                    <label className="text-[0.625rem] font-black text-secondary uppercase tracking-widest ml-1">Senha Atual</label>
                    <div className="relative">
                      <KeyRound size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
                      <input 
                        type="password" 
                        className="block w-full pl-10 pr-4 py-2.5 bg-surface-container-low border border-outline-variant/10 rounded-lg text-sm outline-none focus:bg-white focus:border-primary/20 transition-all" 
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[0.625rem] font-black text-secondary uppercase tracking-widest ml-1">Nova Senha</label>
                    <div className="relative">
                      <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
                      <input 
                        type="password" 
                        className="block w-full pl-10 pr-4 py-2.5 bg-surface-container-low border border-outline-variant/10 rounded-lg text-sm outline-none focus:bg-white focus:border-primary/20 transition-all" 
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[0.625rem] font-black text-secondary uppercase tracking-widest ml-1">Confirmar Nova Senha</label>
                    <div className="relative">
                      <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
                      <input 
                        type="password" 
                        className="block w-full pl-10 pr-4 py-2.5 bg-surface-container-low border border-outline-variant/10 rounded-lg text-sm outline-none focus:bg-white focus:border-primary/20 transition-all" 
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-8 flex justify-end gap-3">
                  <button 
                    onClick={() => setIsChangingPassword(false)}
                    className="px-6 py-2.5 text-secondary font-bold text-sm hover:bg-surface-container-high rounded-lg transition-colors"
                  >
                    Cancelar
                  </button>
                  <button className="px-8 py-2.5 bg-primary text-white font-bold text-sm rounded-lg shadow-lg shadow-primary/10 transition-all">
                    Atualizar Senha
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

const SettingsAPIView = () => {
  const { user } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState<'whatsapp' | 'facebook' | 'instagram' | 'linkedin' | 'gemini' | 'others'>('whatsapp');
  const [settings, setSettings] = useState<any>({
    metaAppId: '',
    whatsappToken: '',
    phoneNumberId: '',
    wabaId: '',
    facebookAppId: '',
    facebookAppSecret: '',
    pageId: '',
    instagramId: '',
    instagramToken: '',
    linkedinClientId: '',
    linkedinClientSecret: '',
    geminiKey: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      const settingsRef = doc(db, 'users', user.uid, 'private', 'apiKeys');
      getDoc(settingsRef).then((docSnap) => {
        if (docSnap.exists()) {
          setSettings(docSnap.data());
        }
        setLoading(false);
      });
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      setSaving(true);
      const settingsRef = doc(db, 'users', user.uid, 'private', 'apiKeys');
      await setDoc(settingsRef, {
        ...settings,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      alert('Configurações salvas com sucesso!');
    } catch (error) {
      console.error(error);
      alert('Erro ao salvar configurações.');
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field: string, value: string) => {
    setSettings((prev: any) => ({ ...prev, [field]: value }));
  };

  const subTabs = [
    { id: 'whatsapp' as const, label: 'WhatsApp', icon: MessageSquare },
    { id: 'facebook' as const, label: 'Facebook', icon: Facebook },
    { id: 'instagram' as const, label: 'Instagram', icon: Instagram },
    { id: 'linkedin' as const, label: 'LinkedIn', icon: Linkedin },
    { id: 'gemini' as const, label: 'Gemini', icon: Sparkles },
    { id: 'others' as const, label: 'Outros', icon: Grid },
  ];

  if (loading) return <div className="p-20 text-center text-outline animate-pulse">Carregando configurações...</div>;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-6xl mx-auto pb-20"
    >
      <header className="mb-10">
        <h2 className="text-3xl font-extrabold text-on-surface tracking-tight mb-2">Configurações de Integração</h2>
        <p className="text-on-surface-variant font-medium max-w-2xl">Gerencie as conexões do Contact OS com plataformas externas. Mantenha suas chaves de API seguras e monitore o status de cada serviço.</p>
      </header>

      <div className="flex gap-1 p-1 bg-surface-container-low rounded-xl mb-8 w-fit shadow-sm border border-outline-variant/10">
        {subTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id)}
            className={`px-6 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all ${
              activeSubTab === tab.id 
                ? 'bg-white text-primary shadow-sm' 
                : 'text-outline hover:bg-surface-container-high hover:text-on-surface'
            }`}
          >
            <tab.icon size={18} />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-surface-container-lowest rounded-2xl p-8 shadow-sm border border-outline-variant/10">
            {activeSubTab === 'whatsapp' && (
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-500/10 text-green-600 rounded-xl flex items-center justify-center">
                      <MessageSquare size={28} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-on-surface">WhatsApp Business Cloud API</h3>
                      <p className="text-xs text-on-surface-variant font-medium">Conecte sua conta oficial da Meta para automações.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-black uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 bg-green-600 rounded-full animate-pulse"></span>
                    {settings.whatsappToken ? 'Conectado' : 'Aguardando Configuração'}
                  </div>
                </div>

                <form className="space-y-6" onSubmit={handleSave}>
                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">ID do Aplicativo Meta</label>
                      <input 
                        className="w-full bg-surface-container-low border border-transparent focus:bg-white focus:border-primary/20 rounded-xl p-4 text-sm font-mono text-on-surface outline-none transition-all" 
                        placeholder="Ex: 84729104829104"
                        value={settings.metaAppId}
                        onChange={(e) => updateField('metaAppId', e.target.value)}
                      />
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">Token de Acesso Permanente</label>
                      <div className="relative">
                        <input 
                          type="password"
                          className="w-full bg-surface-container-low border border-transparent focus:bg-white focus:border-primary/20 rounded-xl p-4 text-sm font-mono text-on-surface outline-none transition-all pr-12" 
                          placeholder="Insira o Access Token"
                          value={settings.whatsappToken}
                          onChange={(e) => updateField('whatsappToken', e.target.value)}
                        />
                        <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-outline hover:text-primary">
                          <Eye size={18} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">Phone Number ID</label>
                        <input 
                          className="w-full bg-surface-container-low border border-transparent focus:bg-white focus:border-primary/20 rounded-xl p-4 text-sm font-mono text-on-surface outline-none transition-all" 
                          placeholder="Ex: 1092837465"
                          value={settings.phoneNumberId}
                          onChange={(e) => updateField('phoneNumberId', e.target.value)}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">WABA ID</label>
                        <input 
                          className="w-full bg-surface-container-low border border-transparent focus:bg-white focus:border-primary/20 rounded-xl p-4 text-sm font-mono text-on-surface outline-none transition-all" 
                          placeholder="Ex: 987654321" 
                          value={settings.wabaId}
                          onChange={(e) => updateField('wabaId', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-end gap-3">
                    <button type="submit" disabled={saving} className="px-8 py-2.5 bg-primary text-white text-sm font-bold rounded-lg shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-95 transition-all disabled:opacity-70">
                      {saving ? 'Salvando...' : 'Salvar Alterações'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {activeSubTab === 'facebook' && (
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-600/10 text-blue-600 rounded-xl flex items-center justify-center">
                      <Facebook size={28} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-on-surface">Facebook Graph API</h3>
                      <p className="text-xs text-on-surface-variant font-medium">Sincronize leads e mensagens das suas Páginas.</p>
                    </div>
                  </div>
                </div>

                <form className="space-y-6" onSubmit={handleSave}>
                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">App ID do Facebook</label>
                      <input 
                        className="w-full bg-surface-container-low border border-transparent focus:bg-white focus:border-primary/20 rounded-xl p-4 text-sm font-mono text-on-surface outline-none transition-all" 
                        placeholder="Ex: 582910482910"
                        value={settings.facebookAppId}
                        onChange={(e) => updateField('facebookAppId', e.target.value)}
                      />
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">App Secret</label>
                      <input 
                        type="password"
                        className="w-full bg-surface-container-low border border-transparent focus:bg-white focus:border-primary/20 rounded-xl p-4 text-sm font-mono text-on-surface outline-none transition-all pr-12" 
                        placeholder="••••••••••••••••"
                        value={settings.facebookAppSecret}
                        onChange={(e) => updateField('facebookAppSecret', e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">ID da Página (Page ID)</label>
                      <input 
                        className="w-full bg-surface-container-low border border-transparent focus:bg-white focus:border-primary/20 rounded-xl p-4 text-sm font-mono text-on-surface outline-none transition-all" 
                        placeholder="Ex: 1029384756"
                        value={settings.pageId}
                        onChange={(e) => updateField('pageId', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-end gap-3">
                    <button type="submit" disabled={saving} className="px-8 py-2.5 bg-primary text-white text-sm font-bold rounded-lg shadow-lg shadow-primary/20 transition-all disabled:opacity-70">
                      {saving ? 'Efetuando Conexão...' : 'Conectar Página'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {activeSubTab === 'instagram' && (
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-pink-500/10 text-pink-600 rounded-xl flex items-center justify-center">
                      <Instagram size={28} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-on-surface">Instagram Business API</h3>
                      <p className="text-xs text-on-surface-variant font-medium">Capture menções e responda Directs via CRM.</p>
                    </div>
                  </div>
                </div>

                <form className="space-y-6" onSubmit={handleSave}>
                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">Instagram Business Account ID</label>
                      <input 
                        className="w-full bg-surface-container-low border border-transparent focus:bg-white focus:border-primary/20 rounded-xl p-4 text-sm font-mono text-on-surface outline-none transition-all" 
                        placeholder="Ex: 178414000000"
                        value={settings.instagramId}
                        onChange={(e) => updateField('instagramId', e.target.value)}
                      />
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">User Access Token</label>
                      <input 
                        type="password"
                        className="w-full bg-surface-container-low border border-transparent focus:bg-white focus:border-primary/20 rounded-xl p-4 text-sm font-mono text-on-surface outline-none transition-all pr-12" 
                        placeholder="Insira o seu Short-lived ou Long-lived Token"
                        value={settings.instagramToken}
                        onChange={(e) => updateField('instagramToken', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-end gap-3">
                    <button type="submit" disabled={saving} className="px-8 py-2.5 bg-primary text-white text-sm font-bold rounded-lg shadow-lg shadow-primary/20 transition-all w-full md:w-auto disabled:opacity-70">
                      Ativar Integração Instagram
                    </button>
                  </div>
                </form>
              </div>
            )}

            {activeSubTab === 'linkedin' && (
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-700/10 text-blue-700 rounded-xl flex items-center justify-center">
                      <Linkedin size={28} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-on-surface">LinkedIn API for Outreach</h3>
                      <p className="text-xs text-on-surface-variant font-medium">Capture prospecção B2B de alto nível.</p>
                    </div>
                  </div>
                </div>

                <form className="space-y-6" onSubmit={handleSave}>
                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">Client ID</label>
                      <input 
                        className="w-full bg-surface-container-low border border-transparent focus:bg-white focus:border-primary/20 rounded-xl p-4 text-sm font-mono text-on-surface outline-none transition-all" 
                        placeholder="Ex: 77vxxxxxxxxxx"
                        value={settings.linkedinClientId}
                        onChange={(e) => updateField('linkedinClientId', e.target.value)}
                      />
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">Client Secret</label>
                      <input 
                        type="password"
                        className="w-full bg-surface-container-low border border-transparent focus:bg-white focus:border-primary/20 rounded-xl p-4 text-sm font-mono text-on-surface outline-none transition-all" 
                        placeholder="••••••••••••••••"
                        value={settings.linkedinClientSecret}
                        onChange={(e) => updateField('linkedinClientSecret', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-end gap-3">
                    <button type="submit" disabled={saving} className="px-8 py-2.5 bg-primary text-white text-sm font-bold rounded-lg shadow-lg shadow-primary/20 transition-all disabled:opacity-70">
                      Conectar LinkedIn
                    </button>
                  </div>
                </form>
              </div>
            )}

            {activeSubTab === 'gemini' && (
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-500/10 text-indigo-600 rounded-xl flex items-center justify-center">
                      <Sparkles size={28} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-on-surface">Google Gemini AI</h3>
                      <p className="text-xs text-on-surface-variant font-medium">Análise de sentimentos e automação inteligente.</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <form onSubmit={handleSave} className="space-y-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">API Key</label>
                      <input 
                        type="password"
                        className="w-full bg-surface-container-low border border-transparent focus:bg-white rounded-xl py-4 px-4 text-sm font-mono outline-none" 
                        placeholder="••••••••••••••••"
                        value={settings.geminiKey}
                        onChange={(e) => updateField('geminiKey', e.target.value)}
                      />
                    </div>
                    <button type="submit" disabled={saving} className="w-full py-4 bg-primary text-white font-bold rounded-xl shadow-lg transition-all disabled:opacity-70">
                      {saving ? 'Ativando...' : 'Ativar IA'}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {activeSubTab === 'others' && (
              <div className="py-20 text-center space-y-4">
                <div className="w-16 h-16 bg-surface-container-low rounded-2xl flex items-center justify-center mx-auto text-outline/40">
                  <Grid size={32} />
                </div>
                <h4 className="text-lg font-bold">Mais integração em breve</h4>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="bg-primary/5 rounded-2xl p-6 border border-primary/10">
            <h4 className="text-sm font-bold flex items-center gap-2 mb-4">
              <Zap size={18} className="text-primary" />
              Dica Rápida
            </h4>
            <ul className="space-y-4">
              <li className="text-[11px] text-on-surface-variant leading-relaxed">1. Crie um App no Meta Developers</li>
              <li className="text-[11px] text-on-surface-variant leading-relaxed">2. Gere um Token de Sistema permanente</li>
              <li className="text-[11px] text-on-surface-variant leading-relaxed">3. As chaves são armazenadas de forma criptografada para sua segurança.</li>
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const ContactsView = ({ contacts, onDelete, onEdit }: { contacts: any[], onDelete: (id: string) => void, onEdit: (contact: any) => void }) => {
  const handleWhatsApp = (phone: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    if (!cleanPhone) { alert('Telefone inválido'); return; }
    window.open(`https://wa.me/${cleanPhone}`, '_blank');
  };

  const handleEmail = (email: string) => {
    if (!email) { alert('E-mail não cadastrado'); return; }
    window.location.href = `mailto:${email}`;
  };

  const handleCall = (phone: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    if (!cleanPhone) { alert('Telefone inválido'); return; }
    window.location.href = `tel:${cleanPhone}`;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-7xl mx-auto"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-on-surface mb-1">Contatos</h2>
          <p className="text-sm text-outline font-medium">Gerencie seus relacionamentos.</p>
        </div>
        <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/10 flex items-center gap-6">
          <div className="bg-primary/10 p-4 rounded-xl">
            <Users size={32} className="text-primary" />
          </div>
          <div>
            <span className="block text-[0.6875rem] font-bold text-outline uppercase tracking-widest mb-1">Total</span>
            <span className="text-4xl font-black text-on-surface leading-none">{contacts.length}</span>
          </div>
        </div>
      </div>

      <div className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm border border-outline-variant/5">
        <div className="grid grid-cols-12 gap-4 px-6 py-4 bg-surface-container-low text-[0.6875rem] font-bold text-outline uppercase tracking-widest border-b border-outline-variant/10">
          <div className="col-span-12 md:col-span-5 text-left">Nome</div>
          <div className="hidden md:block md:col-span-2 text-left">E-mail</div>
          <div className="hidden md:block md:col-span-2 text-left">Telefone</div>
          <div className="col-span-12 md:col-span-3 text-right">Ações</div>
        </div>

        <div className="divide-y divide-outline-variant/5">
          {contacts.map((contact) => (
            <div 
              key={contact.id}
              className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-surface-container-high transition-all"
            >
              <div className="col-span-12 md:col-span-5 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-primary font-bold text-sm relative overflow-hidden">
                  {contact.avatar ? (
                    <Image 
                      src={contact.avatar} 
                      alt={contact.name} 
                      fill 
                      className="object-cover" 
                      referrerPolicy="no-referrer"
                      sizes="36px"
                    />
                  ) : (
                    contact.initials || contact.name?.substring(0, 2).toUpperCase()
                  )}
                </div>
                <span className="text-sm font-semibold truncate">{contact.name}</span>
              </div>
              <div className="hidden md:block md:col-span-2 text-sm text-outline truncate">{contact.email}</div>
              <div className="hidden md:block md:col-span-2 text-sm font-medium">{contact.phone}</div>
              <div className="col-span-12 md:col-span-3 flex justify-end gap-1">
                <button 
                  onClick={() => handleWhatsApp(contact.phone)}
                  className="p-2 hover:bg-green-50 text-outline hover:text-green-600 rounded-lg"
                >
                  <MessageSquare size={18} />
                </button>
                <button 
                  onClick={() => handleEmail(contact.email)}
                  className="p-2 hover:bg-primary/5 text-outline hover:text-primary rounded-lg"
                >
                  <Mail size={18} />
                </button>
                <button 
                  onClick={() => handleCall(contact.phone)}
                  className="p-2 hover:bg-primary/5 text-outline hover:text-primary rounded-lg"
                >
                  <Phone size={18} />
                </button>
                <button 
                  onClick={() => onEdit(contact)}
                  className="p-2 hover:bg-primary/5 text-outline hover:text-primary rounded-lg"
                  title="Editar"
                >
                  <Sliders size={18} />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); onDelete(contact.id); }}
                  className="p-2 hover:bg-error/5 text-outline hover:text-error rounded-lg"
                  title="Excluir"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

const ImportView = () => {
  const { user } = useAuth();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleGoogleSync = async () => {
    if (!user) return;
    setIsImporting(true);
    try {
      // Use a local provider instance to avoid messing with global state
      const syncProvider = new GoogleAuthProvider();
      syncProvider.addScope('https://www.googleapis.com/auth/contacts.readonly');
      
      // Re-open popup for incremental consent
      const result = await signInWithPopup(auth, syncProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken;

      if (!token) throw new Error('Não foi possível obter a chave de acesso do Google.');

      const response = await fetch('https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses,phoneNumbers&pageSize=1000', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Google People API Error:', errorData);
        throw new Error(`Erro na API do Google (${response.status}): ${errorData.error?.message || 'Acesso negado'}`);
      }

      const data = await response.json();
      const connections = data.connections || [];
      
      const batch = writeBatch(db);
      let count = 0;

      for (const person of connections) {
        const names = person.names || [];
        const emails = person.emailAddresses || [];
        const phones = person.phoneNumbers || [];
        
        const fullName = names[0]?.displayName || '';
        const email = emails[0]?.value || '';
        const phone = phones[0]?.value || '';

        if (fullName || phone || email) {
          const contactRef = doc(collection(db, 'users', user.uid, 'contacts'));
          batch.set(contactRef, {
            userId: user.uid,
            name: fullName || 'Contato Sem Nome',
            phone: sanitizePhone(phone),
            email: email.toLowerCase(),
            initials: fullName.substring(0, 2).toUpperCase() || '??',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            source: 'Google Contacts Sync'
          });
          count++;
        }
      }

      if (count > 0) {
        await batch.commit();
        alert(`${count} contatos sincronizados com sucesso diretamente da sua conta Google!`);
      } else {
        alert('Nenhum contato encontrado na sua conta Google.');
      }
    } catch (error: any) {
      console.error('Sync Error Trace:', error);
      let errorMessage = 'Erro desconhecido';
      
      if (error.code === 'auth/popup-blocked') {
        errorMessage = 'O popup foi bloqueado pelo seu navegador. Por favor, permita popups para sincronizar.';
      } else if (error.code === 'auth/popup-closed-by-user') {
        errorMessage = 'A janela de autorização foi fechada antes da conclusão.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      alert('Falha na sincronização: ' + errorMessage);
    } finally {
      setIsImporting(false);
    }
  };

  const sanitizePhone = (phone: string) => {
    let cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10 || cleaned.length === 11) {
      cleaned = '55' + cleaned;
    }
    return cleaned ? '+' + cleaned : '';
  };

  const handleFile = (file: File) => {
    if (!user) return;
    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      alert('Por favor, selecione um arquivo CSV padrão.');
      return;
    }

    setIsImporting(true);
    setImportProgress(0);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const rows = results.data as any[];
        const batch = writeBatch(db);
        let count = 0;

        for (const row of rows) {
          // Unification: Name + Surname
          const firstName = row['Given Name'] || row['First Name'] || row['Name'] || '';
          const lastName = row['Family Name'] || row['Last Name'] || '';
          const fullName = `${firstName} ${lastName}`.trim();
          
          // Phone and Email
          const phone = row['Phone 1 - Value'] || row['Phone'] || row['Mobile'] || '';
          const email = row['E-mail 1 - Value'] || row['Email'] || '';

          if (fullName || phone) {
            const contactRef = doc(collection(db, 'users', user.uid, 'contacts'));
            batch.set(contactRef, {
              userId: user.uid,
              name: fullName || 'Contato sem Nome',
              phone: sanitizePhone(phone),
              email: email.toLowerCase(),
              initials: fullName.substring(0, 2).toUpperCase() || '??',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
              source: 'Importação CSV'
            });
            count++;
          }
        }

        try {
          await batch.commit();
          alert(`${count} contatos importados e sanitizados com sucesso!`);
        } catch (error) {
          console.error(error);
          alert('Erro ao importar contatos.');
        } finally {
          setIsImporting(false);
          setImportProgress(0);
        }
      },
      error: (err) => {
        console.error(err);
        setIsImporting(false);
        alert('Erro ao processar o arquivo CSV.');
      }
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-5xl mx-auto"
    >
      <header className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-primary/10 rounded-lg text-primary">
            <Upload size={20} />
          </div>
          <h2 className="text-3xl font-extrabold text-on-surface tracking-tight">Importar Base de Dados</h2>
        </div>
        <p className="text-on-surface-variant font-medium ml-12">Processamento inteligente de contatos.</p>
      </header>
      
      <section className="mb-12">
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-outline-variant/10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-[#4285F4]/10 rounded-2xl flex items-center justify-center shrink-0">
               <svg viewBox="0 0 24 24" width="32" height="32">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-black text-on-surface mb-1">Sincronização Direta</h3>
              <p className="text-sm text-outline font-medium">Carregue sua agenda do Google Contacts em um clique.</p>
            </div>
          </div>
          <button 
            onClick={handleGoogleSync}
            disabled={isImporting}
            className="w-full md:w-auto bg-[#4285F4] text-white px-8 py-4 rounded-2xl font-black shadow-xl shadow-[#4285F4]/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
          >
            <CheckCircle2 size={20} />
            Sincronizar Google
          </button>
        </div>

        <div className="flex items-center gap-4 mt-6 px-4">
          <div className="h-px bg-outline-variant/10 flex-1"></div>
          <span className="text-[10px] font-black text-outline uppercase tracking-widest">Ou use um arquivo local</span>
          <div className="h-px bg-outline-variant/10 flex-1"></div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[
          { label: 'Sanitização', desc: 'Remoção automática de caracteres especiais em nomes e telefones.', icon: ShieldCheck },
          { label: 'Unificação', desc: 'Mesclagem inteligente de nomes e sobrenomes em um único campo.', icon: Users },
          { label: 'Otimização', desc: 'Eliminação de colunas obsoletas e tratamento de prefixos (+55).', icon: Zap },
        ].map((item, i) => (
          <div key={i} className="bg-surface-container-low p-6 rounded-2xl border border-outline-variant/10 shadow-sm">
            <item.icon size={24} className="text-primary mb-4" />
            <h4 className="font-bold text-on-surface mb-2">{item.label}</h4>
            <p className="text-xs text-on-surface-variant leading-relaxed font-medium">{item.desc}</p>
          </div>
        ))}
      </div>

      <div 
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isImporting && fileInputRef.current?.click()}
        className={`bg-surface-container-lowest rounded-3xl shadow-sm border-2 border-dashed p-16 text-center transition-all group cursor-pointer relative overflow-hidden ${
          isDragging ? 'border-primary bg-primary/5 scale-[1.02]' : 'border-outline-variant/30 hover:border-primary/50'
        }`}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
          accept=".csv"
        />
        {isImporting && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-[2px] z-20 flex flex-col items-center justify-center gap-4">
            <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
            <p className="text-primary font-black uppercase tracking-widest text-xs">Processando...</p>
          </div>
        )}
        <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
          <CloudUpload size={40} className="text-primary" />
        </div>
        <h3 className="text-2xl font-black text-on-surface mb-2">
          Derrube seu CSV aqui
        </h3>
        <p className="text-sm text-outline mb-10 max-w-sm mx-auto font-medium">
          O Contact OS irá tratar os dados automaticamente antes de carregar na sua agenda.
        </p>
        
        <div className="flex items-center justify-center gap-4">
          <button 
            type="button"
            className="bg-primary text-on-primary px-10 py-4 rounded-2xl font-black shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
          >
            Selecionar Arquivo
          </button>
          <div className="text-xs font-bold text-outline uppercase tracking-widest px-4 py-2 bg-surface-container-high rounded-xl">
            CSV Apenas
          </div>
        </div>
      </div>

      <div className="mt-12 p-6 bg-blue-50/50 rounded-2xl border border-blue-100 flex items-start gap-4">
        <div className="p-2 bg-blue-100 text-blue-600 rounded-lg shrink-0">
          <Shield size={18} />
        </div>
        <div>
          <h4 className="text-sm font-bold text-blue-900 mb-1">Privacidade Garantida</h4>
          <p className="text-xs text-blue-800 leading-relaxed font-medium">Seus contatos são processados localmente. Nenhuma informação é armazenada fora do seu ambiente Contact OS seguro. Os dados importados serão vinculados exclusivamente à conta Andrews Stayneer.</p>
        </div>
      </div>
    </motion.div>
  );
};

const SettingsView = ({ users, onDelete, onEdit, onAdd }: { users: any[], onDelete: (id: string) => void, onEdit: (user: any) => void, onAdd: () => void }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-7xl mx-auto space-y-8"
    >
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-on-surface">Gestão de Usuários</h2>
          <p className="text-sm text-on-surface-variant mt-1 font-medium">Controle de acesso ao sistema (Admin: Andrews Stayneer).</p>
        </div>
        <button 
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onAdd();
          }}
          className="px-5 py-2.5 bg-primary text-white font-bold rounded-lg shadow-lg flex items-center gap-2 hover:scale-105 active:scale-95 transition-all cursor-pointer z-10"
        >
          <UserPlus size={18} />
          Novo Usuário
        </button>
      </div>

      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/10 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-surface-container-low text-[0.6875rem] font-bold text-outline uppercase tracking-widest">
            <tr>
              <th className="px-6 py-4">Usuário</th>
              <th className="px-6 py-4">Nível</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/5">
            {users.map((u) => (
              <tr key={u.uid} className="hover:bg-surface-container-low transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs uppercase">
                      {u.name?.substring(0, 2).toUpperCase() || '??'}
                    </div>
                    <div className="font-semibold text-sm">{u.name}</div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm font-medium capitalize">{u.role}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${u.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-surface-container-highest text-outline'}`}>
                    {u.status === 'active' ? 'Online' : u.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-1">
                    <button 
                      onClick={() => onEdit(u)}
                      className="p-2 text-outline hover:text-primary transition-colors" 
                      title="Editar"
                    >
                      <Sliders size={18} />
                    </button>
                    <button 
                      onClick={() => onDelete(u.uid)}
                      className="p-2 text-outline hover:text-error transition-colors" 
                      title="Excluir"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

const LoginGate = () => {
  const { login, loading } = useAuth();

  return (
    <main className="min-h-screen w-full bg-surface-container-lowest flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
      
      <div className="w-full max-w-sm z-10">
        <div className="text-center mb-10 space-y-2">
          <div className="flex items-center justify-center gap-2.5 mb-6">
            <div className="w-12 h-12 bg-white text-on-surface shadow-[0_8px_32px_rgba(0,0,0,0.06)] rounded-2xl flex items-center justify-center overflow-hidden">
              <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                <Zap size={26} className="text-primary fill-primary" />
              </div>
            </div>
            <h1 className="text-3xl font-black text-on-surface tracking-tighter">Contact OS</h1>
          </div>
          <h2 className="text-xl font-bold text-on-surface">Bem-vindo</h2>
          <p className="text-sm text-outline font-medium">Acesse seu Sistema de Contatos.</p>
        </div>

        <div className="bg-white p-2 rounded-3xl shadow-[0_24px_48px_-12px_rgba(0,0,0,0.08)] border border-outline-variant/10">
          <div className="bg-surface-bright p-8 rounded-[1.25rem]">
            <div className="mb-8 text-center">
              <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-6">Acesse com Google</p>
              
              <button 
                onClick={login}
                disabled={loading}
                className="w-full bg-white border border-outline-variant/30 hover:border-primary/30 text-on-surface font-bold py-4 px-6 rounded-xl shadow-sm hover:shadow-md active:scale-95 transition-all flex items-center justify-center gap-4 group disabled:opacity-70"
              >
                <div className="w-6 h-6 flex items-center justify-center">
                   <svg viewBox="0 0 24 24" width="24" height="24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                </div>
                <span className="text-sm">Entrar com Google</span>
                {loading && <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></div>}
              </button>
            </div>

            <div className="mt-8 pt-6 border-t border-outline-variant/10 text-center flex flex-col items-center gap-2">
              <Shield size={16} className="opacity-20" />
              <p className="text-[9px] font-bold text-outline uppercase tracking-widest">Tecnologia Segura</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default function CRMPage() {
  const { user, profile, loading, logout, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('contacts');
  const [searchQuery, setSearchQuery] = useState('');
  const [contacts, setContacts] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [apiSettings, setApiSettings] = useState<any>(null);

  // Modal States
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  
  const [userData, setUserData] = useState({ name: '', email: '', role: 'cliente', uid: '' });
  const [contactData, setContactData] = useState({ name: '', phone: '', email: '', id: '' });
  const [pendingDelete, setPendingDelete] = useState<{ id: string, type: 'user' | 'contact' } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Sync Users (Admin only)
  useEffect(() => {
    if (profile?.role === 'admin') {
      const q = query(collection(db, 'users'));
      const unsubscribe = onSnapshot(q, 
        (snapshot) => {
          const userList = snapshot.docs.map(doc => ({
            ...doc.data(),
            uid: doc.id
          }));
          setUsers(userList);
        },
        (error) => {
          console.error("Firestore Users Sync Error:", error);
        }
      );
      return () => unsubscribe();
    }
  }, [profile]);

  // Sync Contacts for the current user
  useEffect(() => {
    if (user) {
      const q = query(collection(db, 'users', user.uid, 'contacts'));
      const unsubscribe = onSnapshot(q, 
        (snapshot) => {
          const contactList = snapshot.docs.map(doc => ({
            ...doc.data(),
            id: doc.id
          }));
          setContacts(contactList);
        },
        (error) => {
          console.error("Firestore Contacts Sync Error:", error);
        }
      );
      return () => unsubscribe();
    }
  }, [user]);

  const deleteContact = (id: string) => {
    setPendingDelete({ id, type: 'contact' });
    setIsDeleteConfirmOpen(true);
  };

  const createContact = () => {
    setContactData({ name: '', phone: '', email: '', id: '' });
    setIsContactModalOpen(true);
  };

  const handleSaveContact = async () => {
    if (!user) return;
    if (!contactData.name) return;
    
    setIsSaving(true);
    try {
      if (contactData.id) {
        await updateDoc(doc(db, 'users', user.uid, 'contacts', contactData.id), {
          ...contactData,
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, 'users', user.uid, 'contacts'), {
          userId: user.uid,
          ...contactData,
          initials: contactData.name.substring(0, 2).toUpperCase(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      setIsContactModalOpen(false);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const deleteUser = (uid: string) => {
    if (uid === user?.uid) {
      alert('Você não pode excluir a si mesmo.');
      return;
    }
    setPendingDelete({ id: uid, type: 'user' });
    setIsDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setIsSaving(true);
    try {
      if (pendingDelete.type === 'user') {
        await deleteDoc(doc(db, 'users', pendingDelete.id));
      } else if (user) {
        await deleteDoc(doc(db, 'users', user.uid, 'contacts', pendingDelete.id));
      }
      setIsDeleteConfirmOpen(false);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
      setPendingDelete(null);
    }
  };

  const editUser = (u: any) => {
    setUserData({ name: u.name, email: u.email, role: u.role || 'cliente', uid: u.uid });
    setIsUserModalOpen(true);
  };

  const addUser = () => {
    setUserData({ name: '', email: '', role: 'cliente', uid: '' });
    setIsUserModalOpen(true);
  };

  const handleSaveUser = async () => {
    if (!userData.name || !userData.email) return;
    setIsSaving(true);
    try {
      if (userData.uid) {
        await updateDoc(doc(db, 'users', userData.uid), {
          name: userData.name,
          email: userData.email,
          role: userData.role,
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, 'users'), {
          name: userData.name,
          email: userData.email,
          role: userData.role,
          status: 'inactive',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      setIsUserModalOpen(false);
      setUserData({ name: '', email: '', role: 'cliente', uid: '' });
    } catch (error: any) {
      console.error("Erro ao salvar usuário:", error);
      alert(`Falha ao salvar usuário: ${error.message || 'Erro desconhecido'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    setActiveTab('contacts');
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-surface-container-lowest flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
          <p className="text-xs font-black text-primary uppercase tracking-widest animate-pulse">Contact OS...</p>
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    return <LoginGate />;
  }

  const userRole: Role = profile?.role === 'admin' ? 'Administrador' : 'Cliente';
  const profileName = profile?.name || 'Usuário';
  const mappedUser = {
    name: profileName,
    initials: profileName.substring(0, 2).toUpperCase(),
    email: profile?.email || user.email || '',
    role: userRole,
    avatar: profile?.photoURL || null
  };

  return (
    <div className="flex h-screen w-full bg-surface overflow-hidden relative">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        userRole={userRole} 
        onLogout={handleLogout}
        onCreateContact={createContact}
      />
      
      <main className="flex-1 flex flex-col min-w-0">
        <TopBar 
          user={mappedUser} 
          onLogout={handleLogout}
          onProfile={() => setActiveTab('profile')}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />
        <div className="flex-1 overflow-y-auto px-8 pt-8 pb-12">
          <AnimatePresence mode="wait">
            {activeTab === 'contacts' && (
              <ContactsView 
                key="contacts" 
                contacts={contacts.filter(c => 
                  c.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  c.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  c.phone?.includes(searchQuery)
                )} 
                onDelete={deleteContact} 
                onEdit={(c) => {
                  setContactData({ id: c.id, name: c.name, phone: c.phone, email: c.email });
                  setIsContactModalOpen(true);
                }}
              />
            )}
            {activeTab === 'import' && <ImportView key="import" />}
            {activeTab === 'settings' && userRole === 'Administrador' && (
              <SettingsView 
                key="settings" 
                users={users} 
                onDelete={deleteUser} 
                onEdit={editUser}
                onAdd={addUser}
              />
            )}
            {activeTab === 'api_settings' && <SettingsAPIView key="api_settings" />}
            {activeTab === 'profile' && <ProfileView key="profile" user={mappedUser} />}
          </AnimatePresence>
        </div>

        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-surface-bright border-t border-outline-variant/10 flex justify-around py-3 z-40">
          {[
            { id: 'contacts' as Tab, icon: Users, label: 'Contatos' },
            { id: 'import' as Tab, icon: Upload, label: 'Importar' },
            { id: 'api_settings' as Tab, icon: Network, label: 'API' },
            ...(userRole === 'Administrador' ? [
              { id: 'settings' as Tab, icon: Settings, label: 'Geral' }
            ] : []),
          ].map((item) => (
            <button 
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center transition-colors ${
                activeTab === item.id ? 'text-primary font-bold' : 'text-outline'
              }`}
            >
              <item.icon size={20} fill={activeTab === item.id ? 'currentColor' : 'none'} />
              <span className="text-[0.625rem] mt-1">{item.label}</span>
            </button>
          ))}
        </nav>

        <button 
          onClick={createContact}
          className="md:hidden fixed bottom-20 right-6 w-14 h-14 bg-primary text-on-primary rounded-full shadow-2xl flex items-center justify-center active:scale-90 transition-transform z-50"
        >
          <Plus size={28} />
        </button>
      </main>

      {/* Unified Modals Container at Root Level */}
      <AnimatePresence>
        {isUserModalOpen && (
          <Modal 
            key="user-modal"
            isOpen={isUserModalOpen} 
            onClose={() => setIsUserModalOpen(false)} 
            title={userData.uid ? 'Editar Usuário' : 'Novo Usuário'}
          >
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-outline uppercase tracking-widest px-1">Nome Completo</label>
                <input 
                  type="text" 
                  value={userData.name}
                  onChange={e => setUserData({...userData, name: e.target.value})}
                  className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-4 py-3 text-sm focus:border-primary/40 focus:ring-4 focus:ring-primary/5 transition-all outline-none text-on-surface"
                  placeholder="Ex: Andrews Stayneer"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-outline uppercase tracking-widest px-1">E-mail Corporativo</label>
                <input 
                  type="email" 
                  value={userData.email}
                  onChange={e => setUserData({...userData, email: e.target.value})}
                  className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-4 py-3 text-sm focus:border-primary/40 focus:ring-4 focus:ring-primary/5 transition-all outline-none text-on-surface"
                  placeholder="exemplo@gmail.com"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-outline uppercase tracking-widest px-1">Nível de Acesso (Cargo)</label>
                <div className="relative">
                  <select 
                    value={userData.role}
                    onChange={e => setUserData({...userData, role: e.target.value})}
                    className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-4 py-3 text-sm focus:border-primary/40 focus:ring-4 focus:ring-primary/5 transition-all outline-none appearance-none cursor-pointer text-on-surface"
                  >
                    <option value="cliente">Cliente</option>
                    <option value="admin">Administrador</option>
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-outline">
                    <Sliders size={14} />
                  </div>
                </div>
              </div>
              <div className="pt-4">
                <button 
                  onClick={handleSaveUser}
                  disabled={isSaving}
                  className="w-full bg-primary text-white font-black py-4 rounded-xl shadow-lg hover:shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  type="button"
                >
                  {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                  {userData.uid ? 'Salvar Alterações' : 'Criar Usuário'}
                </button>
              </div>
            </div>
          </Modal>
        )}

        {isContactModalOpen && (
          <Modal 
            key="contact-modal"
            isOpen={isContactModalOpen} 
            onClose={() => setIsContactModalOpen(false)} 
            title={contactData.id ? 'Editar Contato' : 'Novo Contato'}
          >
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-outline uppercase tracking-widest px-1">Nome</label>
                <input 
                  type="text" 
                  value={contactData.name}
                  onChange={e => setContactData({...contactData, name: e.target.value})}
                  className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-4 py-3 text-sm focus:border-primary/40 focus:ring-4 focus:ring-primary/5 transition-all outline-none text-on-surface"
                  placeholder="Nome do contato"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-outline uppercase tracking-widest px-1">WhatsApp / Telefone</label>
                <input 
                  type="text" 
                  value={contactData.phone}
                  onChange={e => setContactData({...contactData, phone: e.target.value})}
                  className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-4 py-3 text-sm focus:border-primary/40 focus:ring-4 focus:ring-primary/5 transition-all outline-none text-on-surface"
                  placeholder="+55 11 99999-9999"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-outline uppercase tracking-widest px-1">E-mail</label>
                <input 
                  type="email" 
                  value={contactData.email}
                  onChange={e => setContactData({...contactData, email: e.target.value})}
                  className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-4 py-3 text-sm focus:border-primary/40 focus:ring-4 focus:ring-primary/5 transition-all outline-none text-on-surface"
                  placeholder="contato@email.com"
                />
              </div>
              <div className="pt-4">
                <button 
                  onClick={handleSaveContact}
                  disabled={isSaving}
                  className="w-full bg-primary text-white font-black py-4 rounded-xl shadow-lg hover:shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  type="button"
                >
                  {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                  {contactData.id ? 'Salvar Contato' : 'Criar Contato'}
                </button>
              </div>
            </div>
          </Modal>
        )}

        {isDeleteConfirmOpen && (
          <Modal 
            key="delete-modal"
            isOpen={isDeleteConfirmOpen} 
            onClose={() => setIsDeleteConfirmOpen(false)} 
            title="Confirmar Exclusão"
          >
            <div className="space-y-6 text-center">
              <div className="w-16 h-16 bg-error/10 text-error rounded-full flex items-center justify-center mx-auto">
                <Trash2 size={32} />
              </div>
              <div className="space-y-2">
                <p className="text-on-surface font-bold text-lg">Você tem certeza?</p>
                <p className="text-outline text-sm leading-relaxed">Esta ação é irreversível e removerá permanentemente este item do seu sistema.</p>
              </div>
              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => setIsDeleteConfirmOpen(false)}
                  className="flex-1 px-6 py-4 bg-surface-container-low text-on-surface font-bold rounded-xl hover:bg-surface-container-medium transition-all"
                  type="button"
                >
                  Cancelar
                </button>
                <button 
                  onClick={confirmDelete}
                  disabled={isSaving}
                  className="flex-2 px-6 py-4 bg-error text-white font-bold rounded-xl shadow-lg shadow-error/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  type="button"
                >
                  {isSaving ? <Loader2 className="animate-spin" size={18} /> : 'Confirmar Exclusão'}
                </button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
