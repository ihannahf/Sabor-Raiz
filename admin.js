/* FIREBASE CONFIG */

const firebaseConfig = {
    apiKey: "SUA_API_KEY",
    authDomain: "SEU_AUTH_DOMAIN",
    projectId: "SEU_PROJECT_ID",
    storageBucket: "SEU_STORAGE_BUCKET",
    messagingSenderId: "SEU_MESSAGING_SENDER_ID",
    appId: "SEU_APP_ID"
};

firebase.initializeApp(firebaseConfig);

const db = firebase.firestore();

/* VARIÁVEIS */

let products = [];
let categories = [];
let editingId = null;
let selectedImage = "";

const defaultImage =
"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600&auto=format&fit=crop";

/* LOAD */

window.onload = () => {

    /* PIX */

    db.collection("settings")
    .doc("pix")
    .get()
    .then((doc) => {

        if(doc.exists){
            document.getElementById('pixKey').value =
            doc.data().key;
        }

    });

    /* CATEGORIAS */

    db.collection("categories")
    .onSnapshot((snapshot) => {

        categories = [];

        snapshot.forEach(doc => {

            categories.push({
                id: doc.id,
                ...doc.data()
            });

        });

        renderCategories();

    });

    /* PRODUTOS */

    db.collection("products")
    .onSnapshot((snapshot) => {

        products = [];

        snapshot.forEach(doc => {

            products.push({
                id: doc.id,
                ...doc.data()
            });

        });

        renderProducts();

    });

}

/* IMAGEM */

document.getElementById('image')
.addEventListener('change', function(e){

    const file = e.target.files[0];

    const preview =
    document.getElementById('previewImage');

    if(!file) return;

    const reader = new FileReader();

    reader.onload = function(event){

        selectedImage = event.target.result;

        preview.src = selectedImage;

        preview.style.display = 'block';
    };

    reader.readAsDataURL(file);

});

/* PIX */

function savePix(){

    const pix =
    document.getElementById('pixKey').value.trim();

    if(!pix){
        return toast(
            'Digite uma chave PIX',
            '#d9534f'
        );
    }

    db.collection("settings")
    .doc("pix")
    .set({ key: pix })
    .then(() => {

        toast('Chave PIX salva!');

    });

}

/* CATEGORIA */

function addCategory(){

    const input =
    document.getElementById('newCategory');

    const value = input.value.trim();

    if(!value){

        return toast(
            'Digite uma categoria',
            '#d9534f'
        );

    }

    const slug =
    value.toLowerCase().replace(/\s+/g,'-');

    db.collection("categories")
    .add({
        value: slug,
        label: value
    })
    .then(() => {

        toast('Categoria criada!');

        input.value = "";

    });

}

function deleteCategory(id){

    if(confirm('Apagar categoria?')){

        db.collection("categories")
        .doc(id)
        .delete();

    }

}

/* PRODUTOS */

function addOrUpdateProduct(){

    const name =
    document.getElementById('name').value.trim();

    const category =
    document.getElementById('category').value;

    const price =
    parseFloat(document.getElementById('price').value);

    const desc =
    document.getElementById('desc').value.trim();

    if(!name || isNaN(price) || price < 0){

        return toast(
            'Preencha nome e preço',
            '#d9534f'
        );

    }

    const data = {
        name,
        category,
        price,
        desc,
        image:selectedImage || defaultImage
    };

    if(editingId){

        db.collection("products")
        .doc(editingId)
        .update(data)
        .then(() => {

            toast('Produto atualizado!');

            clearForm();

        });

    }
    else{

        db.collection("products")
        .add(data)
        .then(() => {

            toast('Produto cadastrado!');

            clearForm();

        });

    }

}

function editProduct(id){

    const p =
    products.find(x => x.id === id);

    editingId = id;

    document.getElementById('name').value = p.name;
    document.getElementById('category').value = p.category;
    document.getElementById('price').value = p.price;
    document.getElementById('desc').value = p.desc;

    selectedImage = p.image || "";

    const preview =
    document.getElementById('previewImage');

    preview.src =
    selectedImage || defaultImage;

    preview.style.display = 'block';

    toast('Produto carregado para edição');

    window.scrollTo({
        top:0,
        behavior:'smooth'
    });

}

function deleteProduct(id){

    if(confirm('Excluir produto definitivamente?')){

        db.collection("products")
        .doc(id)
        .delete()
        .then(() => {

            toast(
                'Produto removido',
                '#d9534f'
            );

        });

    }

}

/* RENDER */

function renderCategories(){

    document.getElementById('categoryList').innerHTML =
    categories.map(cat => `
        <div class="category">
            <span>${cat.label}</span>

            <span
                style="
                cursor:pointer;
                color:#d9534f;
                font-weight:bold;
                margin-left:10px;
                "
                onclick="deleteCategory('${cat.id}')"
            >
                X
            </span>
        </div>
    `).join('');

    document.getElementById('category').innerHTML =
    categories.map(cat => `
        <option value="${cat.label}">
            ${cat.label}
        </option>
    `).join('');

}

function renderProducts(){

    const container =
    document.getElementById('productList');

    if(products.length === 0){

        container.innerHTML =
        '<p>Nenhum produto cadastrado.</p>';

        return;
    }

    container.innerHTML = products.map(p => `

        <div class="product-item">

            <img src="${p.image || defaultImage}">

            <div class="product-info">

                <div class="product-name">
                    ${p.name}
                </div>

                <div class="product-price">
                    R$ ${Number(p.price)
                    .toFixed(2)
                    .replace('.', ',')}
                </div>

                <div class="badge">
                    ${p.category}
                </div>

                <p
                    style="
                    margin-top:10px;
                    font-size:14px;
                    color:#666
                    "
                >
                    ${p.desc}
                </p>

                <div class="actions">

                    <button
                        class="btn btn-green"
                        onclick="editProduct('${p.id}')"
                    >
                        Editar
                    </button>

                    <button
                        class="btn btn-danger"
                        onclick="deleteProduct('${p.id}')"
                    >
                        Excluir
                    </button>

                </div>

            </div>

        </div>

    `).join('');

}

/* LIMPAR */

function clearForm(){

    editingId = null;

    document.getElementById('name').value = "";
    document.getElementById('price').value = "";
    document.getElementById('desc').value = "";
    document.getElementById('image').value = "";

    document.getElementById('previewImage')
    .style.display = 'none';

    selectedImage = "";

}

/* TOAST */

function toast(text, color = '#5DB053'){

    const div =
    document.createElement('div');

    div.className = 'toast';

    div.style.background = color;

    div.textContent = text;

    document.body.appendChild(div);

    setTimeout(() => {

        div.remove();

    }, 3000);

}