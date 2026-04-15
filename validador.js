const form = document.getElementById('form-validar');
const btn = document.getElementById('btn-validar');
const cpfInput = document.getElementById('cpf-validar');
let status = document.getElementById('status');

// novo: array de clientes (carrega do localStorage se existir)
const clients = JSON.parse(localStorage.getItem('clients') || '[]');

if (!status) {
  status = document.createElement('div');
  status.id = 'status';
  btn.insertAdjacentElement('afterend', status);
}

form.addEventListener('submit', function (ev) {
  ev.preventDefault();

  // mostra mensagens nativas (email, required, date, etc.)
  if (!form.reportValidity()) return;

  const nome = document.getElementById('nome').value.trim();
  const email = document.getElementById('email').value.trim();
  const cpf = cpfInput.value.trim();
  const nascimento = document.getElementById('nascimento').value;
  const senha = document.getElementById('senha').value;

  // validações adicionais (opcionais)
  if (!nome || !email || !cpf || !nascimento || !senha) {
    status.innerHTML = `<span style="color:red">Preencha todos os campos.</span>`;
    return;
  }

  const cpflimpo = cpf.replace(/\D/g, '');

  if (!validarCPF(cpflimpo)) {
    status.innerHTML = `<span style="color:red">❌ CPF ${cpflimpo} é inválido.</span>`;
    return;
  }

  // novo: criar objeto cliente, salvar no array e persistir
  const cliente = {
    nome,
    email,
    cpf: cpflimpo,
    nascimento,
    senha // opcional: não salve senha em texto plano em produção
  };

   // Substitui os primeiros 3 dígitos e os 2 últimos dígitos por *
    const cpfMascarado = cpflimpo.replace(/^(\d{3})\.(\d{3})\.(\d{3})-(\d{2})$/, "***.$2.$3-**");

    console.log(cpfMascarado); // Saída: ***.456.789-**

  clients.push(cliente);
  localStorage.setItem('clients', JSON.stringify(clients));

  status.innerHTML = `<span style="color:green">✅ Cliente validado e salvo! Total: ${clients.length}</span>`;

  // renderiza todos os cadastros (não só o recém-criado)
  mostrarDados();

  form.reset(); // limpa o formulário após salvar
});

// função algoritmo do CPF
function validarCPF(cpf) {
  if (!cpf || cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  let s = 0, r;
  for (let i = 1; i <= 9; i++) s += parseInt(cpf[i - 1], 10) * (11 - i);
  r = (s * 10) % 11;
  if (r === 10) r = 0;
  if (r !== parseInt(cpf[9], 10)) return false;
  s = 0;
  for (let i = 1; i <= 10; i++) s += parseInt(cpf[i - 1], 10) * (12 - i);
  r = (s * 10) % 11;
  if (r === 10) r = 0;
  return r === parseInt(cpf[10], 10);
}

function maskCPF(cpf) {
  const only = String(cpf).replace(/\D/g, '');
  if (only.length !== 11) return cpf; // se não for 11 dígitos, retorna original
  // mostra: ***.<4-6> .*** - <10-11>
  return `***.${only.slice(3,6)}.***-${only.slice(9,11)}`;
}

function mostrarDados(cliente) {
  const lista = Array.isArray(cliente) ? cliente : (cliente ? [cliente] : clients);
  const ul = document.getElementById('lista-clientes');
  if (ul) ul.innerHTML = '';

  lista.forEach(element => {
    const li = document.createElement('li');

    const nomeEl = document.createElement('div');
    nomeEl.textContent = element.nome;

    const emailEl = document.createElement('div');
    emailEl.textContent = element.email;

    const cpfEl = document.createElement('div');
    cpfEl.textContent = maskCPF(element.cpf); // usa função de máscara

    li.appendChild(nomeEl);
    li.appendChild(emailEl);
    li.appendChild(cpfEl);
    ul.appendChild(li);
  });
}

// renderiza ao carregar a página os cadastros já salvos
mostrarDados();


