fetch('https://viacep.com.br/ws/..../json/')
    .then(function (resposta) { // terminou a comunicação e achou o recurso
        console.log('Terminou o fetch');

        console.log('resposta', resposta);

        resposta.json()
            .then(function (dados) {
                console.log('terminou o json')
                console.log('dados', dados)
            })
})

.catch(function () { // não terminou a comunicação
    console.log('erro')
})

// --------------------------------------------------------------------------------------------

fetch('/usuarios')
    .then((res) => res.json())
    .then((dados) => fetch('/cargo', usuario))
    .then((resCargo) => resCargo.json())
    .then((dadosCargo) => console.log('dadosCargo', dadosCargo))




function nomeada() {
    console.log('posso chamar ela de novo')
}

//function () {
//        console.log('apenas callbacks podem chamar a função anonima')
//}

//.then(function () {
//    console.log('agora ela funciona')
//})

//() => {
//    console.log('função anonima reduzida, como vista acima')
//}

function buscar() {

    if(cep.length < 8) return;

    const cep = input_cep.value;

    fetch(`https://viacep.com.br/ws/${cep}/json/`)
    .then((resposta) => {
        resposta.json.then((dados) => {
            input_uf.value = dados.uf;
        });
    })
    .catch((erro) => {
            console.log('erro');
    })
    .finally(() => {
        console.log("terminou tudo")
    })
}


