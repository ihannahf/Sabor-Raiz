/* FIREBASE */

const firebaseConfig = {
            apiKey: "AIzaSyCBV3BRsynzIAS1jAcl124nYPeyUWHzfC0",
            authDomain: "projeto-sabor-raiz.firebaseapp.com",
            projectId: "projeto-sabor-raiz",
            storageBucket: "projeto-sabor-raiz.firebasestorage.app",
            messagingSenderId: "911413350410",
            appId: "1:911413350410:web:49be44cc4a0c9e255b8ff3"
        };

firebase.initializeApp(firebaseConfig);

const db = firebase.firestore();
const auth = firebase.auth();

/* CARRINHO */

let cart = [];

/* LOGIN */

auth.onAuthStateChanged((user) => {

    if(user){

        document.getElementById('telaLogin')
        .style.display = 'none';

        document.getElementById('telaPerfilLogado')
        .style.display = 'block';

        document.getElementById('btnSairSidebar')
        .style.display = 'flex';

        document.getElementById('emailLogado')
        .innerText = user.email;

    }
    else{

        document.getElementById('telaLogin')
        .style.display = 'block';

        document.getElementById('telaPerfilLogado')
        .style.display = 'none';

        document.getElementById('btnSairSidebar')
        .style.display = 'none';

        document.getElementById('emailFirebase')
        .value = '';

        document.getElementById('senhaFirebase')
        .value = '';

    }

});

/* ENTRAR */

function entrarFirebase(){

    const email =
    document.getElementById('emailFirebase')
    .value.trim();

    const senha =
    document.getElementById('senhaFirebase')
    .value;

    if(!email || !senha){

        return toast(
            'Preencha e-mail e senha',
            '#d9534f'
        );

    }

    auth.signInWithEmailAndPassword(email, senha)

    .then(() => {

        toast('Login realizado!');

    })

    .catch((error) => {

        if(error.code === 'auth/user-not-found'){

            auth.createUserWithEmailAndPassword(
                email,
                senha
            )

            .then(() => {

                toast(
                    'Conta criada com sucesso!'
                );

            })

            .catch((e) => {

                toast(
                    'Erro ao criar conta',
                    '#d9534f'
                );

            });

        }
        else{

            toast(
                'Erro no login',
                '#d9534f'
            );

        }

    });

}

/* SAIR */

function sairFirebase(){

    auth.signOut()

    .then(() => {

        toast('Você saiu da conta!');

        showPage(
            'perfil',
            document.querySelectorAll('.nav-item')[3]
        );

    });

}

/* LOAD */

window.onload = () => {

    updateCart();

    /* CATEGORIAS */

    db.collection("categories")
    .onSnapshot((snapshot) => {

        let catHtml = `
        <button
            class="category-btn active"
            onclick="filterCategory('todos', this)"
        >
            Todos
        </button>
        `;

        snapshot.forEach(doc => {

            let cat = doc.data();

            catHtml += `
            <button
                class="category-btn"
                onclick="filterCategory('${cat.label}', this)"
            >
                ${cat.label}
            </button>
            `;

        });

        document.getElementById('categories')
        .innerHTML = catHtml;

    });

    /* PRODUTOS */

    db.collection("products")
    .onSnapshot((snapshot) => {

        let gridHtml = '';

        if(snapshot.empty){

            gridHtml = `
            <p style="color:#777;">
                O cardápio está vazio.
            </p>
            `;

        }
        else{

            snapshot.forEach(doc => {

                let prod = doc.data();

                gridHtml += `

                <div
                    class="card product-card"
                    data-category="${prod.category}"
                >

                    <img
                        src="${prod.image}"
                        alt="${prod.name}"
                    >

                    <div class="card-info">

                        <div class="card-title">
                            ${prod.name}
                        </div>

                        <div class="card-desc">
                            ${prod.desc}
                        </div>

                        <div class="card-footer">

                            <div class="price">
                                R$ ${Number(prod.price)
                                .toFixed(2)
                                .replace('.', ',')}
                            </div>

                            <button
                                class="btn-add"
                                onclick="
                                addCart(
                                '${prod.name}',
                                ${prod.price}
                                )
                                "
                            >
                                +
                            </button>

                        </div>

                    </div>

                </div>

                `;

            });

        }

        document.getElementById('productGrid')
        .innerHTML = gridHtml;

    });

}

/* PÁGINAS */

function showPage(id, element){

    document.querySelectorAll('.page')
    .forEach(p => p.classList.remove('active'));

    document.querySelectorAll('.nav-item')
    .forEach(n => n.classList.remove('active'));

    document.getElementById(id)
    .classList.add('active');

    if(element){
        element.classList.add('active');
    }

}

/* FILTRO */

function filterCategory(category, element){

    document.querySelectorAll('.category-btn')
    .forEach(btn => btn.classList.remove('active'));

    element.classList.add('active');

    document.querySelectorAll('.product-card')
    .forEach(card => {

        let cat = card.dataset.category;

        card.style.display =
        (
            category === 'todos' ||
            cat === category
        )
        ? "flex"
        : "none";

    });

}

/* PESQUISA */

function searchProducts(){

    let value =
    document.getElementById('searchInput')
    .value
    .toLowerCase();

    document.querySelectorAll('.product-card')
    .forEach(card => {

        let title =
        card.querySelector('.card-title')
        .innerText
        .toLowerCase();

        let desc =
        card.querySelector('.card-desc')
        .innerText
        .toLowerCase();

        card.style.display =
        (
            title.includes(value) ||
            desc.includes(value)
        )
        ? "flex"
        : "none";

    });

}

/* CARRINHO */

function addCart(name, price){

    cart.push({
        name,
        price
    });

    updateCart();

    toast(name + ' adicionado!');

}

function removeCart(index){

    cart.splice(index, 1);

    updateCart();

    toast(
        'Produto removido',
        '#d9534f'
    );

}

function updateCart(){

    let container =
    document.getElementById('cartItems');

    let total = 0;

    document.getElementById('cart-count')
    .innerText = cart.length;

    if(cart.length === 0){

        container.innerHTML = `
        <p style="color:#777;text-align:center;">
            Carrinho vazio
        </p>
        `;

        document.getElementById('cartTotal')
        .innerText = 'Total: R$ 0,00';

        return;
    }

    let html = "";

    cart.forEach((item, index) => {

        total += item.price;

        html += `

        <div class="cart-item">

            <div>

                <strong>
                    ${item.name}
                </strong>

                <br>

                <span
                    class="remove-btn"
                    onclick="removeCart(${index})"
                >
                    Remover
                </span>

            </div>

            <div>
                R$ ${item.price
                .toFixed(2)
                .replace('.', ',')}
            </div>

        </div>

        `;

    });

    container.innerHTML = html;

    document.getElementById('cartTotal')
    .innerText =
    `Total: R$ ${total
    .toFixed(2)
    .replace('.', ',')}`;

}

/* FINALIZAR */

function finishOrder(){

    if(cart.length === 0){

        return toast(
            'Carrinho vazio',
            '#d9534f'
        );

    }

    if(!auth.currentUser){

        toast(
            'Faça login para pedir!',
            '#d9534f'
        );

        return showPage(
            'perfil',
            document.querySelectorAll('.nav-item')[3]
        );

    }

    let metodo =
    document.getElementById('payment').value;

    let total =
    cart.reduce((a,b) => a + b.price, 0);

    let pedidoId =
    Math.floor(Math.random() * 9000) + 1000;

    let orderHtml = `

    <div
        class="panel"
        style="margin-bottom:15px;"
    >

        <strong>
            Pedido #${pedidoId}
        </strong>

        - Realizado com sucesso

        <br>

        Valor:
        R$ ${total.toFixed(2).replace('.', ',')}

        - Forma:
        ${metodo.toUpperCase()}

    </div>

    `;

    let ordersDiv =
    document.getElementById('orders');

    if(
        ordersDiv.innerHTML
        .includes("Nenhum pedido")
    ){
        ordersDiv.innerHTML = "";
    }

    ordersDiv.innerHTML =
    orderHtml + ordersDiv.innerHTML;

    cart = [];

    updateCart();

    toast('Pedido realizado!');

    showPage(
        'pedidos',
        document.querySelectorAll('.nav-item')[2]
    );

}

/* TOAST */

function toast(text, color="#5DB053"){

    let div =
    document.createElement('div');

    div.className = "toast";

    div.style.background = color;

    div.innerText = text;

    document.body.appendChild(div);

    setTimeout(() => {

        div.remove();

    }, 3000);

}