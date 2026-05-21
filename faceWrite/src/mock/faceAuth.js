const USERS = [
  { id: "001", name: "Maria Rodrigues", email: "maria@empresa.com", initials: "MR", confidence: 94.2 },
  { id: "002", name: "João Silva", email: "joao@empresa.com", initials: "JS", confidence: 88.7 },
  { id: "003", name: "Ana Costa", email: "ana@empresa.com", initials: "AC", confidence: 97.1 },
]

export async function recognizeFace() {
  // simula o delay da IA processando
  await delay(2500)

  // simula 90% de chance de reconhecer, 10% de falhar
  if (Math.random() < 0.1) {
    throw new Error("Rosto não reconhecido na base de dados")
  }

  // retorna um usuário aleatório da base
  return USERS[Math.floor(Math.random() * USERS.length)]
}

export async function getUserContext(userId) {
  await delay(500)

  return {
    lastDocument: "Relatório Q2 — Estratégia de Produto",
    lastLine: 9,
    lastCol: 42,
    lastDevice: "iPhone 15 Pro",
    lastSeen: "43 min atrás",
  }
}

function delay(ms) {
  return new Promise(res => setTimeout(res, ms))
}