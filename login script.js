import { initializeApp } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-app.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    sendPasswordResetEmail,
    signInAnonymously
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-auth.js";

/* FIREBASE CONFIG */

const firebaseConfig = {
    apiKey: "AIzaSyCBV3BRsynzIAS1jAcl124nYPeyUWHzfC0",
    authDomain: "projeto-sabor-raiz.firebaseapp.com",
    projectId: "projeto-sabor-raiz",
    storageBucket: "projeto-sabor-raiz.firebasestorage.app",
    messagingSenderId: "911413350410",
    appId: "1:911413350410:web:49be44cc4a0c9e255b8ff3",
    measurementId: "G-97TG3H7GD9"
};

/* INICIAR FIREBASE */

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

/* MENSAGEM */

window.exibirMensagem = function(idElemento, texto, tipo){

    const box = document.getElementById(idElemento);

    box.textContent = texto;

    box.className = "msg-box";

    if(tipo === "sucesso"){
        box.classList.add("msg-sucesso");
    }
    else if(tipo === "erro"){
        box.classList.add("msg-erro");
    }

    setTimeout(() => {
        box.className = "msg-box";
    }, 5000);
}

/* TRADUÇÃO DOS ERROS */

function traduzirErroFirebase(error){

    console.error(error);

    switch(error.code){

        case 'auth/invalid-credential':
        case 'auth/user-not-found':
        case 'auth/wrong-password':
            return "Ops! E-mail ou senha incorretos.";

        case 'auth/email-already-in-use':
            return "Esse e-mail já está cadastrado.";

        case 'auth/weak-password':
            return "A senha precisa ter pelo menos 6 caracteres.";

        case 'auth/invalid-email':
            return "Digite um e-mail válido.";

        case 'auth/network-request-failed':
            return "Você está sem internet.";

        case 'auth/too-many-requests':
            return "Muitas tentativas. Aguarde um pouco.";

        default:
            return "Ocorreu um erro inesperado.";
    }
}

/* LOGIN */

window.login = async function(event){

    event.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const senha = document.getElementById("loginSenha").value;

    try{

        await signInWithEmailAndPassword(auth, email, senha);

        exibirMensagem(
            "msgLogin",
            "Login realizado com sucesso!",
            "sucesso"
        );

        document.getElementById("loginEmail").value = "";
        document.getElementById("loginSenha").value = "";

        setTimeout(() => {
            window.location.href = "pagina principal.html";
        }, 1500);

    }
    catch(error){

        exibirMensagem(
            "msgLogin",
            traduzirErroFirebase(error),
            "erro"
        );

    }
}

/* CADASTRO */

window.cadastrar = async function(event){

    event.preventDefault();

    const email = document.getElementById("cadastroEmail").value;
    const senha = document.getElementById("cadastroSenha").value;

    try{

        await createUserWithEmailAndPassword(auth, email, senha);

        exibirMensagem(
            "msgCadastro",
            "Conta criada com sucesso!",
            "sucesso"
        );

        document.getElementById("cadastroNome").value = "";
        document.getElementById("cadastroEmail").value = "";
        document.getElementById("cadastroSenha").value = "";

        setTimeout(() => {
            fechar("cadastroModal");
        }, 2000);

    }
    catch(error){

        exibirMensagem(
            "msgCadastro",
            traduzirErroFirebase(error),
            "erro"
        );

    }
}

/* RECUPERAR SENHA */

window.recuperar = async function(event){

    event.preventDefault();

    const email = document.getElementById("recuperarEmail").value;

    try{

        await sendPasswordResetEmail(auth, email);

        exibirMensagem(
            "msgSenha",
            "Link enviado para seu e-mail!",
            "sucesso"
        );

        setTimeout(() => {

            fechar("senhaModal");

            document.getElementById("recuperarEmail").value = "";

        }, 3000);

    }
    catch(error){

        exibirMensagem(
            "msgSenha",
            traduzirErroFirebase(error),
            "erro"
        );

    }
}

/* VISITANTE */

window.visitante = async function(){

    try{

        await signInAnonymously(auth);

        exibirMensagem(
            "msgVisitante",
            "Entrando como visitante...",
            "sucesso"
        );

        setTimeout(() => {
            window.location.href = "pagina principal.html";
        }, 1500);

    }
    catch(error){

        exibirMensagem(
            "msgVisitante",
            traduzirErroFirebase(error),
            "erro"
        );

    }
}

/* MODAIS */

window.abrir = function(id){

    document.getElementById(id).style.display = "flex";

    document.querySelectorAll('.msg-box')
    .forEach(box => box.className = 'msg-box');
}

window.fechar = function(id){

    document.getElementById(id).style.display = "none";
}

window.onclick = function(event){

    document.querySelectorAll(".modal").forEach(modal => {

        if(event.target === modal){
            modal.style.display = "none";
        }

    });
}