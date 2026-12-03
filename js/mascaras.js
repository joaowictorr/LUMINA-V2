// Formata o CPF (000.000.000-00) e o CEP (00000-000) enquanto o usuário digita.
document.querySelectorAll('[data-mascara]').forEach((campo) => {
  campo.addEventListener('input', () => {
    const numeros = campo.value.replace(/\D/g, '');
    if (campo.dataset.mascara === 'cpf') {
      campo.value = numeros.slice(0, 11)
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    } else {
      campo.value = numeros.slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2');
    }
  });
});

// Busca o endereço do CEP na API ViaCEP e mostra abaixo do campo.
document.querySelectorAll('[data-mascara="cep"]').forEach((campo) => {
  const texto = document.createElement('small');
  texto.setAttribute('role', 'status');
  campo.insertAdjacentElement('afterend', texto);

  async function buscar() {
    const cep = campo.value.replace(/\D/g, '');
    if (cep.length !== 8) { texto.textContent = ''; return; }

    texto.textContent = 'Buscando endereço...';
    try {
      const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const dados = await resposta.json();
      if (cep !== campo.value.replace(/\D/g, '')) return; // o CEP mudou durante a busca

      if (dados.erro) {
        texto.textContent = 'CEP não encontrado.';
        return;
      }
      const partes = [dados.logradouro, dados.bairro, `${dados.localidade}/${dados.uf}`];
      texto.textContent = 'Endereço: ' + partes.filter(Boolean).join(', ');
    } catch (erro) {
      texto.textContent = 'Não foi possível buscar o endereço agora.';
    }
  }

  campo.addEventListener('input', buscar);
  buscar(); // mostra o endereço de um CEP já salvo
});
