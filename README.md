# 🍽️ Prato Feito - Backend

Backend completo para o restaurante **Prato Feito** desenvolvido em NodeJS com Express e MongoDB.

## 📋 Funcionalidades

- ✅ **Autenticação de usuários** (registro, login, JWT)
- ✅ **Cardápio digital** com 7 pratos disponíveis
- ✅ **Sistema de pedidos online**
- ✅ **Pagamentos integrados** (PIX, boleto, cartão de crédito/débito)
- ✅ **Gestão de usuários e endereços**
- ✅ **API RESTful** completa

## 🚀 Tecnologias Utilizadas

- **Node.js** com Express
- **MongoDB** com Mongoose
- **JWT** para autenticação
- **Stripe** para pagamentos com cartão
- **Express Validator** para validações
- **CORS** para segurança

## 📦 Instalação

### 1. Clone o repositório
```bash
git clone [URL_DO_REPOSITORIO]
cd prato-feito-backend
```

### 2. Instale as dependências
```bash
npm install
```

### 3. Configure as variáveis de ambiente
```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/prato-feito
JWT_SECRET=sua-chave-secreta
STRIPE_SECRET_KEY=sua-chave-stripe
```

### 4. Inicie o servidor
```bash
# Modo desenvolvimento
npm run dev

# Modo produção
npm start
```

## 🗄️ Estrutura do Banco de Dados

### Coleções:
- **usuarios**: Informações dos clientes
- **pratos**: Cardápio do restaurante
- **pedidos**: Pedidos realizados
- **pagamentos**: Registros de pagamento

## 📊 Cardápio Inicial (7 Pratos)

1. **Filé Mignon ao Molho Madeira** - R$ 45,90
2. **Frango Grelhado com Legumes** - R$ 32,90
3. **Lasanha Bolonhesa** - R$ 38,90
4. **Peixe à Dore com Arroz** - R$ 42,90
5. **Costela Assada com Batatas** - R$ 48,90
6. **Salada Caesar com Frango** - R$ 28,90
7. **Strogonoff de Carne** - R$ 35,90

## 🔗 Endpoints da API

### Autenticação
- `POST /api/auth/registrar` - Registrar novo usuário
- `POST /api/auth/login` - Login de usuário
- `GET /api/auth/perfil` - Obter perfil do usuário

### Cardápio
- `GET /api/pratos` - Listar todos os pratos
- `GET /api/pratos/:id` - Detalhes de um prato

### Pedidos
- `POST /api/pedidos` - Criar novo pedido
- `GET /api/pedidos` - Listar pedidos do usuário
- `GET /api/pedidos/:id` - Detalhes de um pedido
- `PUT /api/pedidos/:id/cancelar` - Cancelar pedido

### Pagamentos
- `POST /api/pagamentos/cartao` - Pagar com cartão
- `POST /api/pagamentos/pix` - Pagar com PIX
- `POST /api/pagamentos/boleto` - Pagar com boleto

## 🧪 Testes

Para testar a API, você pode usar ferramentas como:
- **Postman**
- **Insomnia**
- **Thunder Client** (VS Code)

## 📝 Exemplos de Uso

### Criar um novo usuário
```bash
curl -X POST http://localhost:3000/api/auth/registrar \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "João Silva",
    "email": "joao@email.com",
    "senha": "123456",
    "telefone": "11999999999"
  }'
```

### Fazer login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "joao@email.com",
    "senha": "123456"
  }'
```

### Criar pedido
```bash
curl -X POST http://localhost:3000/api/pedidos \
  -H "Authorization: Bearer SEU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "itens": [
      {
        "prato": "ID_DO_PRATO",
        "quantidade": 2
      }
    ],
    "formaPagamento": "pix"
  }'
```

## 🚀 Deploy

### Opções de hospedagem:
- **Heroku** (com MongoDB Atlas)
- **AWS EC2** (com MongoDB Atlas)
- **DigitalOcean** (com MongoDB Atlas)
- **Vercel** (serverless)

## 📞 Suporte

Para dúvidas ou suporte, entre em contato através do email: lucianosilvaferreira22@gmail.com

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo LICENSE para mais detalhes.
