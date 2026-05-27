<div align="center">
  <img src="public/logopithallremovebg.png" alt="PitHall Logo" width="200"/>
  
  # PitHall
  
  **Plataforma de Gerenciamento de Campeonatos F1 Virtual**
  
  Uma aplicação web moderna para organizar e acompanhar campeonatos de Fórmula 1 virtuais com sistema completo de classificações, calendário, pilotos e equipes.
  
  [pithall.com](https://pithall.com)
  
</div>
---

##  Sobre o Projeto

PitHall é uma Progressive Web App (PWA) desenvolvida para facilitar o gerenciamento de campeonatos de F1 virtual. A plataforma permite criar campeonatos, convidar membros, cadastrar pilotos e equipes, gerenciar calendários de corridas e acompanhar classificações em tempo real.

### Principais Funcionalidades

- Criação e gerenciamento de múltiplos campeonatos
- Sistema de membros com diferentes níveis de permissão
- Cadastro de pilotos e equipes (incluindo temporadas oficiais F1/F2)
- Calendário completo de corridas
- Registro de resultados detalhados
- Classificações de pilotos e construtores
- Sistema de pontuação personalizável
- Interface multilíngue (Português, Inglês, Espanhol)
- Instalável como aplicativo nativo (PWA)

---

##  Tecnologias Utilizadas

### Frontend

- **React** - Biblioteca JavaScript para construção de interfaces
- **TypeScript** - Superset JavaScript com tipagem estática
- **Vite** - Build tool moderna e rápida
- **Tailwind CSS** - Framework CSS utilitário
- **shadcn/ui** - Coleção de componentes React reutilizáveis
- **React Router** - Gerenciamento de rotas
- **TanStack Query** - Gerenciamento de estado e cache de dados
- **Lucide React** - Biblioteca de ícones
- **date-fns** - Biblioteca para manipulação de datas
- **Sonner** - Sistema de notificações toast

### Backend

- **Supabase** - Backend as a Service
  - PostgreSQL para banco de dados
  - Authentication para autenticação de usuários
  - Row Level Security (RLS) para segurança
  - Real-time subscriptions

### Infraestrutura

- **Service Workers** - Cache offline e melhor performance
- **PWA Manifest** - Instalação como aplicativo nativo
- **Vercel** - Plataforma de deploy

---

##  Estrutura do Projeto

```
pithall-champs/
├── public/              # Arquivos estáticos (ícones, manifest)
├── src/
│   ├── components/      # Componentes React
│   ├── contexts/        # Context API providers
│   ├── hooks/           # Custom hooks
│   ├── pages/           # Páginas da aplicação
│   ├── integrations/    # Integração com Supabase
│   └── types/           # Tipos TypeScript
├── supabase/
│   └── migrations/      # Migrações do banco de dados
└── package.json
```

---

##  Características Técnicas

- **Design Responsivo**: Interface adaptável para desktop e mobile
- **PWA**: Funciona offline e pode ser instalado como app
- **Dark Mode**: Tema escuro por padrão
- **Performance**: Otimizado com code splitting e lazy loading
- **Acessibilidade**: Componentes acessíveis e semânticos
- **Segurança**: Autenticação robusta e proteção de rotas
- **Real-time**: Atualizações em tempo real via Supabase
  
</div>
