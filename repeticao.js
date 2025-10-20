const gerarValorAleatorio = (min, max) => {
    return Math.random() * (max - min) + min;
};

const limparFormulario = (cepValido = true) => {
    const camposEndereco = ['logradouro', 'bairro', 'localidade', 'uf'];

    camposEndereco.forEach(id => {
        const elemento = document.getElementById(id);
        if (elemento) {
            elemento.value = "";
            elemento.readOnly = !cepValido;
        }
    });
}

const preencherFormulario = (dados) => {
    document.getElementById('logradouro').value = dados.logradouro;
    document.getElementById('bairro').value = dados.bairro;
    document.getElementById('localidade').value = dados.localidade;
    document.getElementById('uf').value = dados.uf;
}

const buscarCEP = async () => {
    let cep = document.getElementById('cep').value.replace(/\D/g, '');
    const resultadoFrete = document.getElementById('resultado-frete');

    if (cep.length !== 8) {
        limparFormulario(false);
        resultadoFrete.innerHTML = '<span class="text-danger">CEP inválido!</span>';
        return;
    }

    limparFormulario(true);
    try {
        const url = `https://viacep.com.br/ws/${cep}/json/`;
        resultadoFrete.innerHTML = 'Buscando endereço...';
        const response = await fetch(url);
        const dados = await response.json();

        if (dados.erro) {
            resultadoFrete.innerHTML = '<span class="text-danger">CEP não encontrado.</span>';
            limparFormulario(true);
            return;
        }

        preencherFormulario(dados);
        resultadoFrete.innerHTML = 'Endereço encontrado. Clique em "Calcular Frete".';
    } catch (error) {
        resultadoFrete.innerHTML = '<span class="text-danger">Erro ao buscar CEP.</span>';
        console.error('Erro ao buscar CEP:', error);
    }
}

const calcularFreteCorreios = async () => {
    const cepDestino = document.getElementById('cep').value.replace(/\D/g, '');
    const ufDestino = document.getElementById('uf').value.toUpperCase();
    const resultadoFrete = document.getElementById('resultado-frete');

    if (cepDestino.length !== 8 || document.getElementById('logradouro').value === "" || ufDestino.length !== 2) {
        resultadoFrete.innerHTML = '<span class="text-danger">Insira um CEP válido primeiro e aguarde a busca do endereço.</span>';
        return;
    }

    let basePac, baseSedex, prazoPac, prazoSedex;
    const UFs_Proximas = ['SC', 'PR', 'RS'];
    const Outras_UFs_Proximas = ['SP', 'RJ', 'MG', 'ES', 'GO', 'DF', 'MS'];

    if (UFs_Proximas.includes(ufDestino)) {
        basePac = gerarValorAleatorio(10.00, 18.00);
        baseSedex = gerarValorAleatorio(21.00, 36.00);
        prazoPac = '2 a 4 dias úteis';
        prazoSedex = '1 Dia útil';
    } else if (Outras_UFs_Proximas.includes(ufDestino)) {
        basePac = gerarValorAleatorio(20.00, 32.00);
        baseSedex = gerarValorAleatorio(38.00, 58.00);
        prazoPac = '5 a 8 dias úteis';
        prazoSedex = '2 a 4 dias úteis';
    } else {
        basePac = gerarValorAleatorio(35.00, 55.00);
        baseSedex = gerarValorAleatorio(65.00, 90.00);
        prazoPac = '8 a 15 dias úteis';
        prazoSedex = '4 a 7 dias úteis';
    }

    const CustoFixo = 5.00;
    const ValorFinalPAC = basePac + CustoFixo;
    const ValorFinalSEDEX = baseSedex + CustoFixo;

    resultadoFrete.innerHTML = 'Calculando frete (Simulação)...';
    await new Promise(resolve => setTimeout(resolve, 1500));

    let htmlResultado = `
        <p class="mb-1 text-dark border-top pt-2"><strong>PAC:</strong> R$ ${ValorFinalPAC.toFixed(2)} (${prazoPac})</p>
        <p class="mb-0 text-dark"><strong>SEDEX:</strong> R$ ${ValorFinalSEDEX.toFixed(2)} (${prazoSedex})</p>
    `;
    resultadoFrete.innerHTML = htmlResultado;
}

document.addEventListener('DOMContentLoaded', () => {
    const formOrcamento = document.getElementById('formOrcamento');

    if (formOrcamento) {
        const cepInput = document.getElementById('cep');
        if (cepInput) {
            cepInput.addEventListener('blur', buscarCEP);
        }

        const btnCalcularFrete = document.getElementById('btn-calcular-frete');
        if (btnCalcularFrete) {
            btnCalcularFrete.addEventListener('click', calcularFreteCorreios);
        }

        const modalElement = document.getElementById('modalOrcamento');
        const bootstrapModal = modalElement ? new bootstrap.Modal(modalElement) : null;

        const toastElement = document.getElementById('toastSucesso');
        const bootstrapToast = toastElement ? new bootstrap.Toast(toastElement) : null;

        formOrcamento.addEventListener('submit', (event) => {
            event.preventDefault();
            formOrcamento.classList.add('was-validated');

            if (formOrcamento.checkValidity()) {
                if (bootstrapModal) bootstrapModal.hide();
                if (bootstrapToast) bootstrapToast.show();

                formOrcamento.reset();
                formOrcamento.classList.remove('was-validated');

                const resultadoFrete = document.getElementById('resultado-frete');
                if (resultadoFrete) {
                    resultadoFrete.innerHTML = 'Aguardando CEP...';
                }
                limparFormulario(true);
            } else {
                event.stopPropagation();
            }
        }, false);
    }
});