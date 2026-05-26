"use strict";
function validarCategoria(valor) {
    return ["amigo", "trabalho", "familia", "outro"]
        .indexOf(valor) !== -1;
}
class Agenda {
    constructor() {
        this.contatos = [];
        this.contadorId = 1;
        this.listeners = [];
    }
    subscribe(listener) {
        this.listeners = [...this.listeners, listener];
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }
    notificar() {
        const copia = this.listar();
        this.listeners.forEach(listener => listener(copia));
    }
    criar(dados) {
        const novoContato = Object.assign({ id: this.contadorId++ }, dados);
        this.contatos = [...this.contatos, novoContato];
        console.log("Contato criado:", novoContato);
        console.log("Lista atualizada:", this.listar());
        this.notificar();
        return Object.assign({}, novoContato);
    }
    listar() {
        return this.contatos.map(contato => (Object.assign({}, contato)));
    }
    buscarPorId(id) {
        const contato = this.contatos.find(c => c.id === id);
        if (!contato)
            return undefined;
        return Object.assign({}, contato);
    }
    atualizar(id, dados) {
        let contatoAtualizado;
        this.contatos = this.contatos.map(contato => {
            if (contato.id === id) {
                contatoAtualizado = Object.assign(Object.assign({}, contato), dados);
                return contatoAtualizado;
            }
            return contato;
        });
        console.log("Contato atualizado:", contatoAtualizado);
        console.log("Lista atualizada:", this.listar());
        this.notificar();
    }
    remover(id) {
        this.contatos = this.contatos.filter(contato => contato.id !== id);
        console.log("Contato removido:", id);
        console.log("Lista atualizada:", this.listar());
        this.notificar();
    }
}
function extrairCampos(lista, campo) {
    return lista.map(item => item[campo]);
}
const agenda = new Agenda();
const form = document.getElementById("formContato");
const nomeInput = document.getElementById("nome");
const telefoneInput = document.getElementById("telefone");
const emailInput = document.getElementById("email");
const categoriaInput = document.getElementById("categoria");
const favoritadoInput = document.getElementById("favoritado");
const listaHTML = document.getElementById("lista");
const erroHTML = document.getElementById("erro");
let contatoEditandoId = null;
function mostrarErro(msg) {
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
    const dados = {
        nome: nomeInput.value,
        telefone: telefoneInput.value,
        email: emailInput.value || undefined,
        categoria,
        favoritado: favoritadoInput.checked
    };
    if (contatoEditandoId !== null) {
        agenda.atualizar(contatoEditandoId, dados);
    }
    else {
        agenda.criar(dados);
    }
    limparFormulario();
});
function preencherFormulario(contato) {
    contatoEditandoId = contato.id;
    nomeInput.value = contato.nome;
    telefoneInput.value = contato.telefone;
    emailInput.value = contato.email || "";
    categoriaInput.value = contato.categoria;
    favoritadoInput.checked = contato.favoritado;
}
function renderizarLista(contatos) {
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
            console.log("Favorito alterado:", Object.assign(Object.assign({}, contato), atualizado));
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
console.log("Nomes:", extrairCampos(agenda.listar(), "nome"));
console.log("Telefones:", extrairCampos(agenda.listar(), "telefone"));
