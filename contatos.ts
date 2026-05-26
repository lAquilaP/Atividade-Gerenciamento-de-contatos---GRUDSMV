type Categoria = "amigo" | "trabalho" | "familia" | "outro";

interface Contato {
  id: number;
  nome: string;
  telefone: string;
  email?: string;
  categoria: Categoria;
  favoritado: boolean;
}

type NovoContato = Omit<Contato, "id">;

type AtualizarContato = Partial<NovoContato>;

type ContatoPublico = Readonly<Contato>;

function validarCategoria(valor: string): valor is Categoria {

  return ["amigo", "trabalho", "familia", "outro"]
    .indexOf(valor as Categoria) !== -1;
}

class Agenda {

  private contatos: Contato[] = [];

  private contadorId = 1;

  private listeners: Array<(lista: ContatoPublico[]) => void> = [];

  subscribe(listener: (lista: ContatoPublico[]) => void) {

    this.listeners = [...this.listeners, listener];

    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notificar() {

    const copia = this.listar();

    this.listeners.forEach(listener => listener(copia));
  }

  criar(dados: NovoContato): ContatoPublico {

    const novoContato: Contato = {
      id: this.contadorId++,
      ...dados
    };

    this.contatos = [...this.contatos, novoContato];

    console.log("Contato criado:", novoContato);

    console.log("Lista atualizada:", this.listar());

    this.notificar();

    return { ...novoContato };
  }

  listar(): ContatoPublico[] {

    return this.contatos.map(contato => ({
      ...contato
    }));
  }

  buscarPorId(id: number): ContatoPublico | undefined {

    const contato = this.contatos.find(c => c.id === id);

    if (!contato) return undefined;

    return { ...contato };
  }

  atualizar(id: number, dados: AtualizarContato) {

    let contatoAtualizado: Contato | undefined;

    this.contatos = this.contatos.map(contato => {

      if (contato.id === id) {

        contatoAtualizado = {
          ...contato,
          ...dados
        };

        return contatoAtualizado;
      }

      return contato;
    });

    console.log("Contato atualizado:", contatoAtualizado);

    console.log("Lista atualizada:", this.listar());

    this.notificar();
  }

  remover(id: number) {

    this.contatos = this.contatos.filter(
      contato => contato.id !== id
    );

    console.log("Contato removido:", id);

    console.log("Lista atualizada:", this.listar());

    this.notificar();
  }
}

function extrairCampos<T, K extends keyof T>(
  lista: T[],
  campo: K
): T[K][] {

  return lista.map(item => item[campo]);
}

const agenda = new Agenda();

const form = document.getElementById(
  "formContato"
) as HTMLFormElement;

const nomeInput = document.getElementById(
  "nome"
) as HTMLInputElement;

const telefoneInput = document.getElementById(
  "telefone"
) as HTMLInputElement;

const emailInput = document.getElementById(
  "email"
) as HTMLInputElement;

const categoriaInput = document.getElementById(
  "categoria"
) as HTMLSelectElement;

const favoritadoInput = document.getElementById(
  "favoritado"
) as HTMLInputElement;

const listaHTML = document.getElementById(
  "lista"
) as HTMLUListElement;

const erroHTML = document.getElementById(
  "erro"
) as HTMLParagraphElement;

let contatoEditandoId: number | null = null;

function mostrarErro(msg: string) {

  erroHTML.textContent = msg;

  setTimeout(() => {
    erroHTML.textContent = "";
  }, 3000);
}

function limparFormulario() {

  form.reset();

  contatoEditandoId = null;
}

form.addEventListener("submit", (e) => {

  e.preventDefault();

  const categoria = categoriaInput.value;

  if (!validarCategoria(categoria)) {

    mostrarErro("Categoria inválida");

    return;
  }

  const dados: NovoContato = {
    nome: nomeInput.value,
    telefone: telefoneInput.value,
    email: emailInput.value || undefined,
    categoria,
    favoritado: favoritadoInput.checked
  };

  if (contatoEditandoId !== null) {

    agenda.atualizar(contatoEditandoId, dados);

  } else {

    agenda.criar(dados);
  }

  limparFormulario();
});

function preencherFormulario(contato: ContatoPublico) {

  contatoEditandoId = contato.id;

  nomeInput.value = contato.nome;

  telefoneInput.value = contato.telefone;

  emailInput.value = contato.email || "";

  categoriaInput.value = contato.categoria;

  favoritadoInput.checked = contato.favoritado;
}

function renderizarLista(contatos: ContatoPublico[]) {

  listaHTML.innerHTML = "";

  contatos.forEach(contato => {

    const li = document.createElement("li");

    const info = document.createElement("div");

    info.className = "info";

    const nome = document.createElement("strong");

    nome.textContent = contato.nome;

    const categoria = document.createElement("span");

    categoria.className = "categoria";

    categoria.textContent = contato.categoria;

    const telefone = document.createElement("p");

    telefone.className = "telefone";

    telefone.textContent = contato.telefone;

    info.appendChild(nome);

    info.appendChild(categoria);

    info.appendChild(telefone);

    if (contato.email) {

      const email = document.createElement("p");

      email.className = "email";

      email.textContent = contato.email;

      info.appendChild(email);
    }

    info.addEventListener("click", () => {

      preencherFormulario(contato);
    });

    const estrela = document.createElement("button");

    estrela.className = "estrela";

    if (contato.favoritado) {

      estrela.classList.add("favoritado");
    }

    estrela.addEventListener("click", () => {

      const atualizado = {
        favoritado: !contato.favoritado
      };

      agenda.atualizar(contato.id, atualizado);

      console.log(
        "Favorito alterado:",
        {
          ...contato,
          ...atualizado
        }
      );
    });

    li.appendChild(info);

    li.appendChild(estrela);

    listaHTML.appendChild(li);
  });
}


agenda.subscribe(renderizarLista);

agenda.criar({
  nome: "Gabriel",
  telefone: "(11) 99999-9999",
  email: "gabriel@email.com",
  categoria: "trabalho",
  favoritado: false
});

agenda.criar({
  nome: "Max",
  telefone: "(11) 98888-8888",
  categoria: "amigo",
  favoritado: true
});

agenda.criar({
  nome: "Carlos Dev",
  telefone: "(11) 97777-7777",
  categoria: "trabalho",
  favoritado: true
});

agenda.criar({
  nome: "Fran Design",
  telefone: "(11) 96666-6666",
  categoria: "trabalho",
  favoritado: false
});

console.log(
  "Nomes:",
  extrairCampos(agenda.listar(), "nome")
);

console.log(
  "Telefones:",
  extrairCampos(agenda.listar(), "telefone")
);