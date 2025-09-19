import React, { useState, useEffect } from 'react';

// A URL da API é lida da variável de ambiente VITE_API_URL durante o processo de build.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

// --- COMPONENTES DE UI ---
const Button = ({ children, onClick, type = 'button', variant = 'primary', className = '', isLoading = false }) => {
    const baseClasses = "w-full text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:shadow-outline transition-all duration-300 flex items-center justify-center";
    const variantClasses = {
        primary: "bg-cyan-500 hover:bg-cyan-600 disabled:bg-cyan-800",
        secondary: "bg-gray-600 hover:bg-gray-700 disabled:bg-gray-800",
    };
    return (
        <button type={type} onClick={onClick} className={`${baseClasses} ${variantClasses[variant]} ${className}`} disabled={isLoading}>
            {isLoading ? <Spinner /> : children}
        </button>
    );
};

const Input = ({ id, type, value, onChange, placeholder, label }) => (
    <div className="mb-4">
        <label htmlFor={id} className="block text-gray-300 text-sm font-bold mb-2">{label}</label>
        <input
            type={type}
            id={id}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className="shadow appearance-none border border-gray-700 rounded-lg w-full py-3 px-4 bg-gray-700 text-gray-200 leading-tight focus:outline-none focus:shadow-outline focus:border-cyan-500"
        />
    </div>
);

const Textarea = ({ id, value, onChange, placeholder, label }) => (
    <div className="mb-4">
        <label htmlFor={id} className="block text-gray-300 text-sm font-bold mb-2">{label}</label>
        <textarea
            id={id}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            rows="3"
            className="shadow appearance-none border border-gray-700 rounded-lg w-full py-3 px-4 bg-gray-700 text-gray-200 leading-tight focus:outline-none focus:shadow-outline focus:border-cyan-500"
        ></textarea>
    </div>
);

const Spinner = () => (
    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
);

const GroupCard = ({ group, onClick }) => (
    <div
        className="bg-gray-800 p-6 rounded-lg shadow-lg cursor-pointer hover:bg-gray-700 transition-all duration-300 flex justify-between items-center"
        onClick={() => onClick(group.id)}
    >
        <div>
            <h3 className="text-xl font-bold text-white">{group.name}</h3>
            <p className="text-gray-400 mt-1">{group.description}</p>
        </div>
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500"><path d="m9 18 6-6-6-6" /></svg>
    </div>
);

// --- LAYOUTS ---
const AuthLayout = ({ title, subtitle, children }) => (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-900 text-white">
        <div className="w-full max-w-md">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-bold">{title}</h1>
                <p className="text-gray-400 mt-2">{subtitle}</p>
            </div>
            <div className="bg-gray-800 shadow-2xl rounded-2xl px-8 pt-6 pb-8 mb-4">
                {children}
            </div>
        </div>
    </div>
);

const MainLayout = ({ children, onLogout }) => (
    <div className="min-h-screen bg-gray-900">
        <header className="bg-gray-800 shadow-md">
            <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
                <h1 className="text-2xl font-bold text-white">Meu <span className="text-cyan-400">Dashboard</span></h1>
                <Button onClick={onLogout} variant="secondary" className="w-auto px-6">Logout</Button>
            </nav>
        </header>
        <main className="container mx-auto px-6 py-8">
            {children}
        </main>
    </div>
);


// --- PÁGINAS ---

const LoginPage = ({ setView, setToken }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const response = await fetch(`${API_URL}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Credenciais inválidas');
            }

            setToken(data.accessToken);
            setView({ name: 'dashboard' });
        } catch (err) {
            setError(err.message || 'Falha ao fazer login. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthLayout title="Bem-vindo de Volta!" subtitle="Faça login para continuar.">
            <form onSubmit={handleLogin}>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" label="Email" />
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="********" label="Senha" />
                {error && <p className="text-red-500 text-xs italic mb-4">{error}</p>}
                <div className="mt-6">
                    <Button type="submit" isLoading={isLoading}>Entrar</Button>
                </div>
            </form>
            <p className="text-center text-gray-400 text-sm mt-6">
                Não tem uma conta?{' '}
                <button onClick={() => setView({ name: 'register' })} className="font-bold text-cyan-400 hover:text-cyan-300">
                    Cadastre-se
                </button>
            </p>
        </AuthLayout>
    );
};

const RegisterPage = ({ setView, setToken }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const response = await fetch(`${API_URL}/api/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                const errorMessage = data.errors ? Object.values(data.errors).join(', ') : (data.error || 'Erro desconhecido');
                throw new Error(errorMessage);
            }

            setToken(data.accessToken);
            setView({ name: 'dashboard' });

        } catch (err) {
            setError(err.message || 'Falha ao criar conta. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthLayout title="Crie sua Conta" subtitle="Comece sua jornada gamificada.">
            <form onSubmit={handleRegister}>
                <Input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome completo" label="Nome Completo" />
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" label="Email" />
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="********" label="Senha" />
                {error && <p className="text-red-500 text-xs italic mb-4">{error}</p>}
                <div className="mt-6">
                    <Button type="submit" isLoading={isLoading}>Cadastrar</Button>
                </div>
            </form>
            <p className="text-center text-gray-400 text-sm mt-6">
                Já tem uma conta?{' '}
                <button onClick={() => setView({ name: 'login' })} className="font-bold text-cyan-400 hover:text-cyan-300">
                    Faça Login
                </button>
            </p>
        </AuthLayout>
    );
};

const DashboardPage = ({ setView, onLogout }) => {
    const [groups, setGroups] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        // Simulação de fetch de dados. Trocar pela chamada real à API.
        const fetchGroups = () => {
            setIsLoading(true);
            setError('');
            // TODO: Implementar GET /api/groups
            setTimeout(() => {
                setGroups([
                    { id: 1, name: "Projeto Verão 2025", description: "Foco total na academia e dieta!" },
                    { id: 2, name: "Hidratação é Vida", description: "Missão: Beber 2L de água por dia." },
                    { id: 3, name: "Clube da Leitura", description: "Ler 1 capítulo por dia." },
                ]);
                setIsLoading(false);
            }, 1500);
        };
        fetchGroups();
    }, []);

    return (
        <MainLayout onLogout={onLogout}>
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold text-white">Meus Grupos</h2>
                <Button onClick={() => setView({ name: 'create-group' })} className="w-auto px-6">
                    Criar Novo Grupo
                </Button>
            </div>
            {isLoading && <Spinner />}
            {error && <p className="text-red-500">{error}</p>}
            {!isLoading && !error && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {groups.map(group => (
                        <GroupCard key={group.id} group={group} onClick={(id) => alert(`Navegar para o grupo ${id}`)} />
                    ))}
                </div>
            )}
        </MainLayout>
    );
};

const CreateGroupPage = ({ setView }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleCreateGroup = (e) => {
        e.preventDefault();
        setIsLoading(true);
        // TODO: Implementar POST /api/groups
        alert(`Criando grupo: ${name}`);
        setTimeout(() => {
            setIsLoading(false);
            setView({ name: 'dashboard' });
        }, 1000);
    };

    return (
        <MainLayout onLogout={() => { /* Não relevante aqui */ }}>
            <div className="max-w-2xl mx-auto">
                <div className="flex items-center mb-8">
                    <button onClick={() => setView({ name: 'dashboard' })} className="text-cyan-400 hover:text-cyan-300 mr-4">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                    </button>
                    <h2 className="text-3xl font-bold text-white">Criar Novo Grupo</h2>
                </div>
                <div className="bg-gray-800 p-8 rounded-lg shadow-lg">
                    <form onSubmit={handleCreateGroup}>
                        <Input id="group-name" type="text" value={name} onChange={(e) => setName(e.target.value)} label="Nome do Grupo" />
                        <Textarea id="group-description" value={description} onChange={(e) => setDescription(e.target.value)} label="Descrição" />
                        <div className="mt-6">
                            <Button type="submit" isLoading={isLoading}>Salvar Grupo</Button>
                        </div>
                    </form>
                </div>
            </div>
        </MainLayout>
    );
};

// --- COMPONENTE PRINCIPAL ---
export default function App() {
    const [token, setToken] = useState(localStorage.getItem('authToken'));
    const [view, setView] = useState({ name: token ? 'dashboard' : 'register' });

    useEffect(() => {
        if (token) {
            localStorage.setItem('authToken', token);
            setView({ name: 'dashboard' });
        } else {
            localStorage.removeItem('authToken');
            // Mantém na tela de login/registro se o token for removido
            if(view.name === 'dashboard'){
                setView({name: 'login'});
            }
        }
    }, [token]);

    const handleLogout = () => {
        setToken(null);
    };

    if (!token) {
        if (view.name === 'login') {
            return <LoginPage setView={setView} setToken={setToken} />;
        }
        return <RegisterPage setView={setView} setToken={setToken} />;
    }

    switch (view.name) {
        case 'dashboard':
            return <DashboardPage setView={setView} onLogout={handleLogout} />;
        case 'create-group':
            return <CreateGroupPage setView={setView} />;
        default:
            return <DashboardPage setView={setView} onLogout={handleLogout} />;
    }
}

