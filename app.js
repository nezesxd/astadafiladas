
import {db,ADMIN_WHATSAPP} from "./firebase.js";
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const $ = s => document.querySelector(s);

const money = n => (Number(n)||0).toLocaleString("pt-BR", {
  style:"currency",
  currency:"BRL"
});

let products = [];
let cart = [];

const toast = m => {
  const t = $("#toast");
  t.textContent = m;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"),2600);
};

const safe = s => String(s??"").replace(/[&<>"']/g,c=>({
  "&":"&amp;",
  "<":"&lt;",
  ">":"&gt;",
  '"':"&quot;",
  "'":"&#39;"
}[c]));

onSnapshot(
  query(collection(db,"products"),where("active","==",true)),
  snap => {
    products = snap.docs.map(d=>({id:d.id,...d.data()}));
    renderProducts();
  },
  err => {
    console.error(err);
    $("#products").innerHTML =
      '<div class="empty">Não foi possível carregar os produtos. Verifique a configuração e as regras do Firebase.</div>';
  }
);

function renderProducts(){
  const term = $("#search").value.toLowerCase();

  const list = products.filter(p =>
    (p.name||"").toLowerCase().includes(term)
  );

  $("#products").innerHTML = list.length
    ? list.map(p=>`
      <article class="product">
        <div class="product-image">
          ${p.image
            ? `<img src="${p.image}" alt="${safe(p.name)}">`
            : '<span>✚</span>'}
        </div>

        <div class="product-info">
          <span class="tag">UNIFORME OFICIAL</span>
          <h3>${safe(p.name)}</h3>
          <p>${safe(p.description||"")}</p>
          <strong class="price">${money(p.price)}</strong>

          <div class="pickers">
            <label>Cor
              <select id="c-${p.id}">
                ${(p.colors||["Única"]).map(c=>
                  `<option>${safe(c)}</option>`
                ).join("")}
              </select>
            </label>

            <label>Tamanho
              <select id="s-${p.id}">
                ${["P","M","G","GG","EXG"].map(s=>
                  `<option>${s}</option>`
                ).join("")}
              </select>
            </label>
          </div>

          <div class="buy-row">
            <label>Qtd.
              <input
                id="q-${p.id}"
                type="number"
                min="1"
                max="${Math.max(1,p.stock||0)}"
                value="1"
              >
            </label>

            <button
              class="primary add"
              data-id="${p.id}"
              ${Number(p.stock)<=0?"disabled":""}
            >
              ADICIONAR
            </button>
          </div>

          <small>
            ${Number(p.stock)>0
              ? `${p.stock} disponível(is)`
              : "Esgotado"}
          </small>
        </div>
      </article>
    `).join("")
    : '<div class="empty">Nenhuma fantasia encontrada no momento.</div>';

  document.querySelectorAll(".add").forEach(b=>{
    b.onclick = () => addCart(b.dataset.id);
  });
}

$("#search").oninput = renderProducts;

function addCart(id){
  const p = products.find(x=>x.id===id);

  const color = $("#c-"+id).value;
  const size = $("#s-"+id).value;
  const qty = Math.max(1,Number($("#q-"+id).value)||1);

  if(qty>Number(p.stock||0)){
    return toast("Quantidade maior que o estoque disponível.");
  }

  const key = [id,color,size].join("|");
  const old = cart.find(x=>x.key===key);

  if(old){
    if(old.qty+qty>Number(p.stock||0)){
      return toast("Estoque insuficiente.");
    }
    old.qty += qty;
  }else{
    cart.push({
      key,
      id,
      name:p.name,
      price:Number(p.price),
      color,
      size,
      qty
    });
  }

  renderCart();
  toast("Produto adicionado ao carrinho!");
}

function renderCart(){
  $("#cartCount").textContent =
    cart.reduce((a,x)=>a+x.qty,0);

  $("#cartItems").innerHTML = cart.length
    ? cart.map(x=>`
      <div class="cart-line">
        <div>
          <b>${safe(x.name)}</b>
          <small>
            ${safe(x.color)} • Tam. ${safe(x.size)} • ${money(x.price)}
          </small>

          <div class="qty-controls">
            <button data-act="minus" data-key="${x.key}">−</button>
            <span>${x.qty}</span>
            <button data-act="plus" data-key="${x.key}">+</button>
            <button data-act="remove" data-key="${x.key}">Remover</button>
          </div>
        </div>

        <strong>${money(x.price*x.qty)}</strong>
      </div>
    `).join("")
    : '<div class="empty">Seu carrinho está vazio.</div>';

  $("#cartTotal").textContent =
    money(cart.reduce((a,x)=>a+x.price*x.qty,0));

  document.querySelectorAll("[data-act]").forEach(b=>{
    b.onclick = ()=>{
      const x = cart.find(i=>i.key===b.dataset.key);

      if(b.dataset.act==="remove"){
        cart = cart.filter(i=>i!==x);
      }

      if(b.dataset.act==="minus"){
        x.qty--;
        if(x.qty<1){
          cart = cart.filter(i=>i!==x);
        }
      }

      if(b.dataset.act==="plus"){
        const p = products.find(i=>i.id===x.id);

        if(x.qty<Number(p?.stock||0)){
          x.qty++;
        }else{
          toast("Estoque insuficiente.");
        }
      }

      renderCart();
    };
  });
}

function drawer(open){
  $("#cartPanel").classList.toggle("open",open);
  $("#shade").classList.toggle("open",open);
}

$("#cartOpen").onclick = ()=>drawer(true);
$("#cartClose").onclick = ()=>drawer(false);
$("#shade").onclick = ()=>drawer(false);


// ========================================
// FINALIZAÇÃO DO PEDIDO PELO WHATSAPP
// ========================================

$("#checkout").onsubmit = async e => {
  e.preventDefault();

  if(!cart.length){
    return toast("Adicione produtos ao carrinho.");
  }

  const form = e.currentTarget;
  const submitButton = form.querySelector('button[type="submit"]');

  const name = $("#customerName").value.trim();
  const phone = $("#customerPhone").value.trim();

  const total = cart.reduce(
    (a,x)=>a+x.price*x.qty,
    0
  );

  // Número oficial do WhatsApp da loja.
  // Remove espaços, parênteses, traços e outros caracteres.
  const adminPhone = String(ADMIN_WHATSAPP||"").replace(/\D/g,"");

  if(!adminPhone){
    return toast("Número de WhatsApp da loja não configurado.");
  }

  // Salva uma cópia dos itens antes de limpar o carrinho.
  const itemsSnapshot = cart.map(({
    id,name,price,color,size,qty
  })=>({
    productId:id,
    name,
    price,
    color,
    size,
    qty
  }));

  const order = {
    customerName:name,
    customerPhone:phone,
    items:itemsSnapshot,
    total,
    status:"recebido",
    createdAt:serverTimestamp(),
    createdAtMs:Date.now()
  };

  // Abre a aba imediatamente para evitar bloqueio do navegador.
  const whatsappTab = window.open("about:blank","_blank");

  if(whatsappTab){
    try{
      whatsappTab.document.title = "Preparando seu pedido...";
      whatsappTab.document.body.innerHTML =
        "<p style='font-family:Arial;padding:24px'>Preparando seu pedido. Aguarde...</p>";
    }catch(_){}
  }

  // Montagem organizada da mensagem.
  const lines = [
    "Olá! Gostaria de fazer um pedido na AS TADAFILADAS.",
    "",
    "================================",
    "         DADOS DO CLIENTE",
    "================================",
    `Nome: ${name}`,
    `Telefone: ${phone}`,
    "",
    "================================",
    "         ITENS DO PEDIDO",
    "================================",
    ""
  ];

  itemsSnapshot.forEach((item,index)=>{
    lines.push(
      `PRODUTO ${index+1}`,
      `Nome: ${item.name}`,
      `Cor: ${item.color}`,
      `Tamanho: ${item.size}`,
      `Quantidade: ${item.qty}`,
      `Valor: ${money(item.price*item.qty)}`,
      ""
    );
  });

  lines.push(
    "================================",
    `TOTAL DO PEDIDO: ${money(total)}`,
    "================================",
    "",
    "Aguardo a confirmação do pedido.",
    "Obrigado!"
  );

  // IMPORTANTE:
  // "\n" gera quebras de linha reais.
  // encodeURIComponent transforma corretamente em %0A para o WhatsApp.
  const message = lines.join("\n");

  const whatsappUrl =
    `https://wa.me/${adminPhone}?text=${encodeURIComponent(message)}`;

  submitButton.disabled = true;
  submitButton.textContent = "REGISTRANDO PEDIDO...";

  try{
    // Registra o pedido no Firebase.
    await addDoc(collection(db,"orders"),order);

    cart = [];
    renderCart();
    drawer(false);
    form.reset();

    // Abre o WhatsApp na aba previamente autorizada.
    if(whatsappTab){
      whatsappTab.location.href = whatsappUrl;
    }else{
      window.location.href = whatsappUrl;
    }

    toast("Pedido registrado! Abrindo o WhatsApp...");

  }catch(err){
    console.error("Erro ao registrar pedido:",err);

    if(whatsappTab){
      whatsappTab.close();
    }

    toast(
      "Não foi possível registrar o pedido. Confira sua conexão e tente novamente."
    );

  }finally{
    submitButton.disabled = false;
    submitButton.textContent = "FINALIZAR PELO WHATSAPP →";
  }
};

renderCart();
