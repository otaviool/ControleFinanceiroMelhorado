const form = document.getElementById('form');
const descImput = document.querySelector('#descricao');
const valorImput = document.querySelector('#montante');
const tipoInput = document.querySelector('#tipo'); 
const balancoH1 = document.querySelector('#balanco');
const receitaP = document.querySelector('#din-positivo');
const despesaP = document.querySelector('#din-negativo');
const transacoesUl = document.querySelector('#transacoes');

const chave_transacoes_ls = 'transacoes';


let transacoesSalvas = JSON.parse(localStorage.getItem(chave_transacoes_ls)) || [];

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const descTransacao = descImput.value.trim();
    const valorRaw = valorImput.value.trim();
    const tipo = tipoInput.value; 

    if (descTransacao === "" || valorRaw === "") {
        alert("Por favor, preencha a descrição e o valor.");
        return;
    }


    let valorFinal = parseFloat(valorRaw);
    if (tipo === 'despesa') {
        valorFinal = -Math.abs(valorFinal);
    }

    const transacao = {
      
        id: transacoesSalvas.length > 0 ? transacoesSalvas[transacoesSalvas.length - 1].id + 1 : 0,
        descricao: descTransacao,
        valor: valorFinal
    };


    transacoesSalvas.push(transacao);
    addTransacaoAoDOM(transacao);
    atualizarTotais(transacao.valor);
    
    localStorage.setItem(chave_transacoes_ls, JSON.stringify(transacoesSalvas));


    descImput.value = "";
    valorImput.value = "";
    descImput.focus();
});


function atualizarTotais(valorAlteracao) {
    // Atualiza o Saldo Geral
    const totalAtual = parseFloat(balancoH1.innerHTML.replace("R$", "")) || 0;
    balancoH1.innerHTML = `R$${(totalAtual + valorAlteracao).toFixed(2)}`;


    if (valorAlteracao > 0) {
        const recAtual = parseFloat(receitaP.innerHTML.replace("+ R$", "")) || 0;
        receitaP.innerHTML = `+ R$${(recAtual + valorAlteracao).toFixed(2)}`;
    } else {
        const despAtual = parseFloat(despesaP.innerHTML.replace("- R$", "")) || 0;
        despesaP.innerHTML = `- R$${(despAtual + Math.abs(valorAlteracao)).toFixed(2)}`;
    }
}

function addTransacaoAoDOM(transacao) {
    const classeCSS = transacao.valor < 0 ? "negativo" : "positivo";
    const sinal = transacao.valor < 0 ? "-" : "";
    
    const li = document.createElement('li');
    li.classList.add(classeCSS);
    li.id = `transacao-${transacao.id}`;
    
    li.innerHTML = `
        ${transacao.descricao} 
        <span>${sinal}R$${Math.abs(transacao.valor).toFixed(2)}</span>
        <button class="delete-btn" onclick="deletaTransacao(${transacao.id})">X</button>
    `;

    transacoesUl.append(li);
}

function deletaTransacao(idTransacao) {
    
    const index = transacoesSalvas.findIndex(t => t.id === idTransacao);
    
    if (index !== -1) {
        const valorRemovido = transacoesSalvas[index].valor;

       
        atualizarTotais(-valorRemovido);

  
        transacoesSalvas.splice(index, 1);
        localStorage.setItem(chave_transacoes_ls, JSON.stringify(transacoesSalvas));

      
        const elemento = document.getElementById(`transacao-${idTransacao}`);
        if (elemento) elemento.remove();
    }
}

function carregarDados() {
    transacoesUl.innerHTML = "";
    balancoH1.innerHTML = "R$0.00";
    receitaP.innerHTML = "+ R$0.00";
    despesaP.innerHTML = "- R$0.00";

    transacoesSalvas.forEach(t => {
        addTransacaoAoDOM(t);
        atualizarTotais(t.valor);
    });
}

carregarDados();