import React, { useState } from 'react';
import { UserSettings } from '../../types';
import { Lock, ArrowRight, Code2 } from 'lucide-react';

interface LoginProps {
  user: UserSettings;
  onLogin: () => void;
}

export const Login: React.FC<LoginProps> = ({ user, onLogin }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === user.password) {
      onLogin();
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="h-screen w-screen bg-[#0f172a] flex items-center justify-center relative overflow-hidden">
        {/* Background effects */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
             <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl"></div>
             <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl"></div>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-2xl w-full max-w-md z-10 shadow-2xl">
            <div className="flex flex-col items-center mb-8">
                <div className="w-16 h-16 bg-primary-600 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-primary-600/40">
                    <Code2 size={32} className="text-white" />
                </div>
                <h1 className="text-3xl font-bold text-white mb-2">DevLauncher</h1>
                <p className="text-gray-400">Bem-vindo de volta, {user.username}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Senha de Acesso</label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
                        <input 
                            type="password" 
                            className={`w-full pl-10 pr-4 py-3 bg-black/20 border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 transition-all ${
                                error ? 'border-red-500 ring-1 ring-red-500' : 'border-white/10 focus:ring-primary-500'
                            }`}
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoFocus
                        />
                    </div>
                    {error && <p className="text-red-500 text-xs mt-2 ml-1">Senha incorreta. Tente novamente.</p>}
                </div>

                <button 
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold shadow-lg shadow-primary-600/20 hover:shadow-primary-600/40 transform hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
                >
                    Entrar <ArrowRight size={18} />
                </button>
                
                <div className="text-center">
                    <button type="button" className="text-sm text-gray-500 hover:text-gray-300 transition-colors">
                        Esqueci minha senha
                    </button>
                </div>
            </form>
        </div>
    </div>
  );
};
