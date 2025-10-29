// ---------- CONFIGURAÇÕES ----------
const TAXA_JUROS_MENSAL = 0.10;   // 10 % normal
const TAXA_JUROS_ATRASO = 0.25;   // 25 % quando atrasar
// ------------------------------------

const form = document.getElementById('form');
const tbody = document.querySelector('#tabela tbody');

function moeda(v) {
    return v.toLocaleString('pt-br', { style: 'currency', currency: 'BRL' });
}
function dias(d1, d2) {
    const umDia = 24 * 60 * 60 * 1000;
    return Math.round(Math.abs((d2 - d1) / umDia));
}

function carregaLista() {
    const lista = JSON.parse(localStorage.getItem('emprestimos') || '[]');
    console.log('Renderizando', lista.length, 'itens');
    tbody.innerHTML = '';

    if (!lista.length) {
        tbody.innerHTML = '<tr id="vazio"><td colspan="8">Nenhum empréstimo cadastrado ainda.</td></tr>';
        return;
    }

    lista.forEach((emp, i) => {
        const hoje = new Date();
        const devol = new Date(emp.dataDevolucao);
        const atr = hoje > devol;                     // true = atrasado
        const diasUteis = dias(new Date(emp.dataSaida), devol);

        let taxa = atr ? TAXA_JUROS_ATRASO : TAXA_JUROS_MENSAL;  // 25 % ou 10 %
        const juros = emp.valor * taxa * (diasUteis / 30);
        const total = emp.valor + juros;

        const tr = document.createElement('tr');
        tr.style.background = atr ? '#dc3545' : '#28a745';
        tr.style.color = '#fff';

        tr.innerHTML = `
      <td>${emp.nome}</td>
      <td>${moeda(emp.valor)}</td>
      <td>${moeda(juros)}</td>
      <td><b>${moeda(total)}</b></td>
      <td>${new Date(emp.dataSaida).toLocaleDateString('pt-br')}</td>
      <td>${devol.toLocaleDateString('pt-br')}</td>
      <td>${atr ? 'ATRASADO' : 'EM DIA'}</td>
      <td><button class="excluir" onclick="remove(${i})">Excluir</button></td>`;
        tbody.appendChild(tr);
    });
}

function remove(idx) {
    const lista = JSON.parse(localStorage.getItem('emprestimos') || '[]');
    lista.splice(idx, 1);
    localStorage.setItem('emprestimos', JSON.stringify(lista));
    carregaLista();
}

form.addEventListener('submit', e => {
    e.preventDefault();
    const emp = {
        nome: form.nome.value.trim(),
        valor: parseFloat(form.valor.value),
        // GRAVA DATA EXATAMENTE COMO FOI DIGITADA
        dataSaida: new Date(form.dataSaida.value + 'T00:00:00').toISOString().slice(0, 10),
        dataDevolucao: new Date(form.dataDevolucao.value + 'T00:00:00').toISOString().slice(0, 10)
    };
    const lista = JSON.parse(localStorage.getItem('emprestimos') || '[]');
    lista.push(emp);
    localStorage.setItem('emprestimos', JSON.stringify(lista));
    form.reset();
    carregaLista();
});

/* primeira carga */
carregaLista();