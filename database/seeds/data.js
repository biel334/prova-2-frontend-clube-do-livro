/** Dados de teste. O primeiro usuário é o de login conhecido (README): teste@exemplo.com / 123456 */
export const users = [
    { name: 'Usuário de Teste', email: 'teste@exemplo.com', password: '123456' },
    { name: 'Ana Souza', email: 'ana.souza@exemplo.com', password: '123456' },
    { name: 'Bruno Lima', email: 'bruno.lima@exemplo.com', password: '123456' },
    { name: 'Carla Mendes', email: 'carla.mendes@exemplo.com', password: '123456' },
    { name: 'Daniel Alves', email: 'daniel.alves@exemplo.com', password: '123456' },
    { name: 'Elisa Rocha', email: 'elisa.rocha@exemplo.com', password: '123456' },
    { name: 'Fábio Cardoso', email: 'fabio.cardoso@exemplo.com', password: '123456' },
    { name: 'Gabriela Nunes', email: 'gabriela.nunes@exemplo.com', password: '123456' },
    { name: 'Henrique Barbosa', email: 'henrique.barbosa@exemplo.com', password: '123456' },
    { name: 'Isabela Farias', email: 'isabela.farias@exemplo.com', password: '123456' },
    { name: 'João Pereira', email: 'joao.pereira@exemplo.com', password: '123456' },
    { name: 'Karina Ribeiro', email: 'karina.ribeiro@exemplo.com', password: '123456' },
    { name: 'Leonardo Castro', email: 'leonardo.castro@exemplo.com', password: '123456' },
    { name: 'Mariana Duarte', email: 'mariana.duarte@exemplo.com', password: '123456' },
    { name: 'Nicolas Teixeira', email: 'nicolas.teixeira@exemplo.com', password: '123456' },
    { name: 'Olívia Correia', email: 'olivia.correia@exemplo.com', password: '123456' },
    { name: 'Pedro Azevedo', email: 'pedro.azevedo@exemplo.com', password: '123456' },
    { name: 'Rafael Monteiro', email: 'rafael.monteiro@exemplo.com', password: '123456' },
    { name: 'Sabrina Freitas', email: 'sabrina.freitas@exemplo.com', password: '123456' },
    { name: 'Thiago Pinto', email: 'thiago.pinto@exemplo.com', password: '123456' },
    { name: 'Úrsula Campos', email: 'ursula.campos@exemplo.com', password: '123456' },
    { name: 'Vitor Guimarães', email: 'vitor.guimaraes@exemplo.com', password: '123456' },
    { name: 'Yasmin Cavalcante', email: 'yasmin.cavalcante@exemplo.com', password: '123456' },
    { name: 'Zeca Andrade', email: 'zeca.andrade@exemplo.com', password: '123456' }
]

export const books = [
    { title: 'Dom Casmurro', author: 'Machado de Assis', year: 1899, status: 'lido' },
    { title: 'Grande Sertão: Veredas', author: 'Guimarães Rosa', year: 1956, status: 'lendo' },
    { title: 'A Hora da Estrela', author: 'Clarice Lispector', year: 1977, status: 'quero-ler' },
    { title: 'Vidas Secas', author: 'Graciliano Ramos', year: 1938, status: 'lido' },
    { title: 'O Cortiço', author: 'Aluísio Azevedo', year: 1890, status: 'quero-ler' },
    { title: 'Capitães da Areia', author: 'Jorge Amado', year: 1937, status: 'lendo' }
]

export const clubs = [
    { name: 'Clássicos Brasileiros', description: 'Machado, Alencar, Aluísio e cia.', current_book: 'Dom Casmurro' },
    { name: 'Ficção Científica', description: 'Robôs, viagens no tempo e futuros possíveis.', current_book: 'Duna' },
    { name: 'Fantasia & Dragões', description: 'Mundos mágicos e sagas épicas.', current_book: 'O Hobbit' },
    { name: 'Policial e Mistério', description: 'Quem matou? A gente descobre junto.', current_book: 'O Caso dos Dez Negrinhos' },
    { name: 'Poesia de Bolso', description: 'Um poema por dia.', current_book: 'Alguma Poesia' }
]

/** Quem participa de quê (índice do usuário → índices dos clubes). O usuário de teste está em 3 clubes */
export const memberships = [
    [0, [0, 1, 2]],
    [1, [0, 1]],
    [2, [0, 3]],
    [3, [1, 2, 4]],
    [4, [2]],
    [5, [0, 4]],
    [6, [3]],
    [7, [1, 3]],
    [8, [0, 2, 4]],
    [9, [4]]
]

export const messages = [
    [0, 1, 'Pessoal, terminei o capítulo da praia. Capitu traiu ou não traiu?'],
    [0, 2, 'Eu acho que é tudo coisa da cabeça do Bentinho!'],
    [0, 0, 'Bentinho é o narrador menos confiável da literatura brasileira 😄'],
    [1, 3, 'Alguém já leu a continuação de Duna?'],
    [1, 0, 'Ainda não, estou na metade do primeiro.']
]
