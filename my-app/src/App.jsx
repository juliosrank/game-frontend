import React, { useState, useEffect } from 'react';

// Endereço base da sua API Java Spring Boot
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

// --- Ícones SVG para usar na UI ---
const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
  </svg>
);

const UsersIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
    <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
  </svg>
);

// --- Componente principal que gerencia o estado da aplicação ---
export default function App() {
  // 'view' agora é um objeto para mais flexibilidade (ex: { name: 'group', id: 1 })
  const [view, setView] = useState({ name: 'login' });
  const [token, setToken] = useState(null);

  // Efeito que executa uma vez para verificar se já existe um token
  useEffect(() => {
    const storedToken = localStorage.getItem('authToken');
    if (storedToken) {
      setToken(storedToken);
      setView({ name: 'dashboard' });
    }
  }, []);

  const handleAuthSuccess = (newToken) => {
    localStorage.setItem('authToken', newToken);
    setToken(newToken);
    setView({ name: 'dashboard' });
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    setToken(null);
    setView({ name: 'login' });
  };

  // Renderiza a tela correta com base no estado 'view'
  const renderView = () => {
    switch (view.name) {
      case 'login':
        return <LoginPage onAuthSuccess={handleAuthSuccess} goToRegister={() => setView({ name: 'register' })} />;
      case 'register':
        return <RegisterPage onAuthSuccess={handleAuthSuccess} goToLogin={() => setView({ name: 'login' })} />;
      case 'dashboard':
        return <DashboardPage onLogout={handleLogout} setView={setView} token={token} />;
      case 'createGroup':
        return <CreateGroupPage setView={setView} token={token} />;
      // Adicionar case 'groupDetail' no futuro
      // case 'groupDetail':
      //   return <GroupDetailPage setView={setView} groupId={view.id} token={token} />;
      default:
        return <LoginPage onAuthSuccess={handleAuthSuccess} goToRegister={() => setView({ name: 'register' })} />;
    }
  };

  return (
    <div className="bg-gray-900 text-white min-h-screen flex flex-col items-center font-sans p-4">
      {renderView()}
    </div>
  );
}

// --- Telas da Aplicação ---

function LoginPage({ onAuthSuccess, goToRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Falha ao fazer login.');
      }

      const data = await response.json();
      onAuthSuccess(data.accessToken);

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Bem-vindo de Volta!"
      subtitle="Faça login para continuar."
      footerText="Não tem uma conta?"
      linkText="Cadastre-se"
      onLinkClick={goToRegister}
    >
      <form onSubmit={handleSubmit}>
        <Input id="email" type="email" label="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Input id="password" type="password" label="Senha" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p className="text-red-400 text-sm text-center my-4">{error}</p>}
        <Button type="submit" isLoading={isLoading}>{isLoading ? 'Entrando...' : 'Entrar'}</Button>
      </form>
    </AuthLayout>
  );
}

function RegisterPage({ onAuthSuccess, goToLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
         if (data.errors) {
            const errorMessages = Object.values(data.errors).join('\n');
            throw new Error(errorMessages);
         }
         throw new Error(data.error || 'Ocorreu um erro no cadastro.');
      }
      onAuthSuccess(data.accessToken);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Crie sua Conta"
      subtitle="Comece sua jornada gamificada."
      footerText="Já tem uma conta?"
      linkText="Faça Login"
      onLinkClick={goToLogin}
    >
      <form onSubmit={handleSubmit}>
        <Input id="name" type="text" label="Nome Completo" value={name} onChange={(e) => setName(e.target.value)} required />
        <Input id="email" type="email" label="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Input id="password" type="password" label="Senha" value={password} onChange={(e) => setPassword(e.target.value)} required minLength="8" />
        {error && <p className="text-red-400 text-sm text-center my-4 whitespace-pre-line">{error}</p>}
        <Button type="submit" isLoading={isLoading}>{isLoading ? 'Criando conta...' : 'Cadastrar'}</Button>
      </form>
    </AuthLayout>
  );
}

function DashboardPage({ onLogout, setView, token }) {
  const [groups, setGroups] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Simulação de chamada de API para buscar os grupos
  useEffect(() => {
    const fetchGroups = async () => {
      try {
        // --- SUBSTITUIR PELA CHAMADA REAL ---
        // Ex: const data = await api.get('/api/groups', token);
        // setGroups(data);

        // Dados de exemplo por enquanto
        const mockGroups = [
          { id: 1, name: 'Projeto Vida Saudável', description: 'Foco em dieta e exercício.', memberCount: 5 },
          { id: 2, name: 'Foco nos Estudos 2024', description: 'Grupo para manter a rotina de estudos.', memberCount: 8 },
          { id: 3, name: 'Leitura Coletiva', description: 'Ler 12 livros este ano.', memberCount: 12 },
        ];
        
        setTimeout(() => { // Simula o delay da rede
            setGroups(mockGroups);
            setIsLoading(false);
        }, 1000);

      } catch (err) {
        setError('Não foi possível carregar os grupos.');
        setIsLoading(false);
      }
    };

    fetchGroups();
  }, [token]);

  return (
    <MainLayout title="Seus Grupos" onLogout={onLogout}>
      <div className="flex justify-end mb-6">
        <Button onClick={() => setView({ name: 'createGroup' })} className="flex items-center space-x-2">
          <PlusIcon />
          <span>Criar Novo Grupo</span>
        </Button>
      </div>

      {isLoading && <p className="text-center text-gray-400">Carregando grupos...</p>}
      {error && <p className="text-center text-red-400">{error}</p>}
      
      {!isLoading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.length > 0 ? (
            groups.map(group => <GroupCard key={group.id} group={group} setView={setView} />)
          ) : (
            <p className="col-span-full text-center text-gray-400">Você ainda não faz parte de nenhum grupo.</p>
          )}
        </div>
      )}
    </MainLayout>
  );
}

function CreateGroupPage({ setView, token }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
        // --- CHAMADA REAL À API ---
        // const response = await api.post('/api/groups', { name, description }, token);
        console.log('Criando grupo:', { name, description });
        alert('Grupo criado com sucesso (simulação)!'); // Substituir por um toast/modal
        setView({ name: 'dashboard' }); // Volta para o dashboard
    } catch (err) {
        setError('Falha ao criar o grupo. Tente novamente.');
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <MainLayout title="Criar Novo Grupo">
        <div className="max-w-xl mx-auto bg-gray-800 p-8 rounded-lg">
            <form onSubmit={handleSubmit}>
                <Input id="groupName" label="Nome do Grupo" value={name} onChange={e => setName(e.target.value)} required />
                <Textarea id="groupDescription" label="Descrição" value={description} onChange={e => setDescription(e.target.value)} required />
                
                {error && <p className="text-red-400 text-center my-4">{error}</p>}

                <div className="flex items-center justify-end space-x-4 mt-6">
                    <button type="button" onClick={() => setView({ name: 'dashboard' })} className="text-gray-400 hover:text-white">Cancelar</button>
                    <Button type="submit" isLoading={isLoading}>{isLoading ? "Salvando..." : "Salvar Grupo"}</Button>
                </div>
            </form>
        </div>
    </MainLayout>
  );
}

// --- Componentes de UI Reutilizáveis ---

// Layout para as telas de autenticação
function AuthLayout({ title, subtitle, children, footerText, linkText, onLinkClick }) {
  return (
    <div className="w-full max-w-md bg-gray-800 p-8 rounded-lg shadow-lg">
      <h2 className="text-3xl font-bold text-center mb-2 text-cyan-400">{title}</h2>
      <p className="text-center text-gray-400 mb-6">{subtitle}</p>
      {children}
      <p className="text-center text-sm text-gray-400 mt-6">
        {footerText}{' '}
        <button onClick={onLinkClick} className="font-semibold text-cyan-400 hover:text-cyan-300">
          {linkText}
        </button>
      </p>
    </div>
  );
}

// Layout principal para telas internas (após login)
function MainLayout({ title, children, onLogout }) {
    return (
        <div className="w-full max-w-6xl mx-auto">
            <header className="flex justify-between items-center mb-8">
                <h1 className="text-4xl font-bold text-cyan-400">{title}</h1>
                {onLogout && (
                     <button onClick={onLogout} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300">
                        Sair
                     </button>
                )}
            </header>
            <main>{children}</main>
        </div>
    );
}

function GroupCard({ group, setView }) {
    return (
        <div 
            className="bg-gray-800 p-6 rounded-lg shadow-lg cursor-pointer hover:bg-gray-700/50 transition-colors duration-300 flex flex-col justify-between"
            // onClick={() => setView({ name: 'groupDetail', id: group.id })}
        >
            <div>
                <h3 className="text-xl font-bold text-cyan-400 mb-2">{group.name}</h3>
                <p className="text-gray-400 text-sm mb-4 h-10">{group.description}</p>
            </div>
            <div className="flex items-center text-sm text-gray-300 mt-4 border-t border-gray-700 pt-4">
                <UsersIcon />
                <span>{group.memberCount} {group.memberCount === 1 ? 'membro' : 'membros'}</span>
            </div>
        </div>
    );
}

function Input({ id, label, ...props }) {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="block text-sm font-bold mb-2 text-gray-400">{label}</label>
      <input
        id={id}
        className="w-full px-3 py-2 text-gray-200 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-shadow"
        {...props}
      />
    </div>
  );
}

function Textarea({ id, label, ...props }) {
    return (
      <div className="mb-4">
        <label htmlFor={id} className="block text-sm font-bold mb-2 text-gray-400">{label}</label>
        <textarea
          id={id}
          rows={4}
          className="w-full px-3 py-2 text-gray-200 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-shadow"
          {...props}
        />
      </div>
    );
  }

function Button({ children, isLoading, className, ...props }) {
  return (
    <button
      className={`bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      disabled={isLoading}
      {...props}
    >
      {isLoading && (
        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      )}
      {children}
    </button>
  );
}

