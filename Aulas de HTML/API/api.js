async function buscar(cep) {

    if(cep.length < 8) return;

    try {
        const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);

        const dados = await resposta.json();

        if(dados.erro) {
            console.log('CEP não encontrado');
            return;
        }

        ipt_logradouro.value = dados.logradouro;
        ipt_bairro.value = dados.bairro;
        ipt_cidade.value = dados.localidade;

    } catch (erro) {
        console.log('Erro na busca', erro.message);
    }


    
}

