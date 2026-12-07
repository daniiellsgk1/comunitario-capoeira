# seed_piloto.py — Dados fictícios para validação em campo (sem dados pessoais reais)

PARTICIPANTES_FICTICIOS = [
    {
        "nome_completo": "Lucas Silva",
        "faixa_etaria": "crianca",
        "telefone_emergencia": "(22) 99100-1122",
        "restricao_saude": "Asma leve (usar bombinha)",
    },
    {
        "nome_completo": "Dona Tereza",
        "faixa_etaria": "idoso",
        "telefone_emergencia": "(22) 99200-3344",
        "restricao_saude": "Nenhuma",
    },
    {
        "nome_completo": "Rafael Costa",
        "faixa_etaria": "jovem",
        "telefone_emergencia": "(22) 99300-5566",
        "restricao_saude": "Nenhuma",
    },
]

COMUNICADOS_FICTICIOS = [
    {
        "titulo": "Treino transferido para a Quadra Coberta",
        "dia_local": "Terça-feira, 18h30 - Quadra da Associação",
        "mensagem": "Devido à chuva, a roda de hoje será na quadra coberta.",
        "urgente": True,
    },
    {
        "titulo": "Roda Aberta de Sábado",
        "dia_local": "Sábado, 09h00 - Praça Central",
        "mensagem": "Trazer garrafa de água.",
        "urgente": False,
    },
]