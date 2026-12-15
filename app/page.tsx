"use client";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type Product = {
  id: string; name: string; brand: string; price: number; image_url: string | null;
  description: string | null; sizes: (string | number)[]; stock_by_size: Record<string, number> | null;
};
type CartLine = { product: Product; size: string; quantity: number; key: string };
const money = (v: number) => new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR", maximumFractionDigits: 0 }).format(v);

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [brand, setBrand] = useState("All");
  const [sizes, setSizes] = useState<Record<string, string>>({});
  const [cart, setCart] = useState<Record<string, CartLine>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    async function load() {
      if (!supabase) { setNotice("Store setup is not finished. Add your Supabase settings to .env.local."); setLoading(false); return; }
      const { data, error } = await supabase.from("products").select("*").eq("active", true).order("created_at", { ascending: false });
      if (!alive) return;
      if (error) setNotice("Products could not load. Please check the store setup.");
      else setProducts((data ?? []) as Product[]);
      setLoading(false);
    }
    void load();
    return () => { alive = false; };
  }, []);

  const shown = useMemo(() => products.filter(p =>
    (brand === "All" || p.brand === brand) &&
    `${p.name} ${p.brand}`.toLowerCase().includes(search.toLowerCase())
  ), [products, brand, search]);
  const lines = Object.values(cart);
  const count = lines.reduce((n, x) => n + x.quantity, 0);
  const total = lines.reduce((n, x) => n + Number(x.product.price) * x.quantity, 0);

  function add(p: Product) {
    const size = sizes[p.id];
    if (!size) { setNotice("Please choose a UK shoe size first."); return; }
    const key = `${p.id}::${size}`;
    const current = cart[key]?.quantity ?? 0;
    const available = Number(p.stock_by_size?.[size] ?? 0);
    if (current >= available) { setNotice("Sorry, that size does not have enough stock."); return; }
    setCart(prev => ({ ...prev, [key]: { product: p, size, quantity: current + 1, key } }));
    setNotice(`${p.name} (UK ${size}) added to your bag.`);
  }
  function change(line: CartLine, delta: number) {
    const next = line.quantity + delta;
    if (next > Number(line.product.stock_by_size?.[line.size] ?? 0)) { setNotice("There is not enough stock in that size."); return; }
    setCart(prev => {
      const copy = { ...prev };
      if (next <= 0) delete copy[line.key];
      else copy[line.key] = { ...line, quantity: next };
      return copy;
    });
  }
  async function placeOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase || saving || !lines.length) return;
    setSaving(true); setNotice("");
    const f = new FormData(e.currentTarget);
    const payload = {
      customer_name: String(f.get("name") ?? ""),
      customer_email: String(f.get("email") ?? ""),
      customer_phone: String(f.get("phone") ?? ""),
      collection_point: String(f.get("point") ?? ""),
      items: lines.map(x => ({ product_id: x.product.id, name: x.product.name, brand: x.product.brand, size: x.size, quantity: x.quantity, price: Number(x.product.price) })),
      total,
      payment_method: String(f.get("payment") ?? "EFT"),
      status: "Pending"
    };
    const { error } = await supabase.from("orders").insert(payload);
    setSaving(false);
    if (error) { console.error(error); setNotice("We could not save your order. Please try again or contact the store."); return; }
    setCart({}); setCheckout(false); setCartOpen(false);
    setNotice("Thank you! Your order request has been received. We will contact you to confirm payment and collection.");
  }

  return <main>
    <div className="topline">WELCOME TO P&amp;M SHOES · STYLE THAT MOVES WITH YOU</div>
    <header className="header wrap">
      <a className="logo" href="#">P<span>&amp;</span>M<small>SHOES</small></a>
      <nav><a href="#shop">Shop</a><a href="#story">Our story</a><a href="#delivery">Delivery</a></nav>
      <div className="headActions"><a className="adminLink" href="/admin/login">OWNER LOGIN</a><button className="bagBtn" onClick={() => setCartOpen(true)}>BAG ({count})</button></div>
    </header>

    <section className="hero wrap">
      <div className="heroCopy"><p className="eyebrow">THE NEXT STEP STARTS HERE</p><h1>Find your<br/><em>everyday</em> pair.</h1><p className="lead">Fresh looks. Everyday comfort. Sneakers made to move with you.</p><a className="button" href="#shop">SHOP THE COLLECTION ↗</a><p className="heroNote">CURATED SNEAKER STYLE · SOUTH AFRICA</p></div>
      <div className="heroArt"><div className="orbit">P&amp;M SHOES · STEP INTO YOUR STYLE ·</div><div className="artCard"><span>✳</span><b>STEP<br/>FORWARD.</b><small>YOUR NEXT MOVE STARTS HERE</small></div><div className="est">EST.<br/>2026</div></div>
    </section>

    <div className="ticker"><span>GOOD SHOES. GOOD ENERGY.</span><b>✳</b><span>YOUR STYLE, YOUR STEP.</span><b>✳</b><span>P&amp;M SHOES.</span></div>

    <section className="section wrap" id="shop">
      <div className="sectionHead"><div><p className="eyebrow">THE COLLECTION</p><h2>Make every step count.</h2></div><p>Explore the collection and find a pair that feels like you.</p></div>
      <div className="shopTools"><input aria-label="Search products" placeholder="Search sneakers or brands..." value={search} onChange={e => setSearch(e.target.value)}/><div className="filters">{["All","Nike","Adidas","Puma","Other"].map(x => <button key={x} className={brand===x?"selected":""} onClick={() => setBrand(x)}>{x}</button>)}</div></div>
      {loading ? <p className="muted">Loading the collection...</p> : !products.length ? <div className="emptyState"><h3>The collection is getting ready.</h3><p>New sneakers will appear here once products are added in the owner dashboard.</p></div> : !shown.length ? <p className="muted">No matches. Try another search.</p> :
      <div className="products">{shown.map(p => <article className="product" key={p.id}><div className="productImage"><span className="tag">{p.brand}</span>{p.image_url ? <img src={p.image_url} alt={p.name}/> : <div className="placeholderShoe"><span>✳</span><b>{p.brand.toUpperCase()}</b><small>P&amp;M SHOES</small></div>}</div><div className="productTitle"><div><small>{p.brand}</small><h3>{p.name}</h3></div><strong>{money(Number(p.price))}</strong></div>{p.description && <p className="description">{p.description}</p>}<label className="sizeSelect">SELECT UK SIZE<select value={sizes[p.id] ?? ""} onChange={e => setSizes(prev => ({...prev,[p.id]:e.target.value}))}><option value="">Choose your size</option>{(p.sizes ?? []).map(s => {const v=String(s);const stock=Number(p.stock_by_size?.[v] ?? 0);return <option key={v} value={v} disabled={stock<=0}>UK {v}{stock<=0?" · OUT OF STOCK":` · ${stock} AVAILABLE`}</option>;})}</select></label><button className="addBtn" onClick={() => add(p)}>ADD TO BAG <span>+</span></button></article>)}</div>}
    </section>

    <section className="story" id="story"><div className="wrap storyInner"><div><p className="eyebrow">THE P&amp;M WAY</p><h2>More than a shoe.<br/><em>It's your next move.</em></h2></div><p>We're building a sneaker store focused on style, comfort and a smooth shopping experience. Find a pair that helps you step into your style.</p></div></section>
    <section className="section wrap delivery" id="delivery"><p className="eyebrow">DELIVERY MADE SIMPLE</p><h2>Your pair, your pickup point.</h2><p className="muted">Choose your preferred PEP/PAXI collection point at checkout. Delivery arrangements will be confirmed with you before payment.</p><div className="steps"><div><b>01</b><span>Choose your sneakers</span></div><div><b>02</b><span>Select your size</span></div><div><b>03</b><span>Enter your collection point</span></div></div><a href="https://www.paxi.co.za/paxi-points" target="_blank" rel="noreferrer" className="textLink">FIND A PAXI POINT ↗</a></section>
    <footer><div className="wrap footerInner"><a className="logo" href="#">P<span>&amp;</span>M<small>SHOES</small></a><p>STEP INTO YOUR STYLE.</p><span>© {new Date().getFullYear()} P&amp;M SHOES</span><a href="mailto:pmshoesorders@gmail.com">CONTACT US</a></div></footer>

    {notice && <div className="notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")}>×</button></div>}
    {cartOpen && <div className="shade" onMouseDown={e => {if(e.target===e.currentTarget)setCartOpen(false);}}><aside className="drawer"><div className="drawerHead"><h2>Your bag ({count})</h2><button onClick={() => setCartOpen(false)}>×</button></div>{!lines.length ? <p className="muted">Your bag is waiting for something fresh.</p> : <>{lines.map(x => <div className="cartLine" key={x.key}><div><b>{x.product.name}</b><small>{x.product.brand} · UK {x.size}</small><div className="qty"><button onClick={() => change(x,-1)}>−</button><span>{x.quantity}</span><button onClick={() => change(x,1)}>+</button></div></div><strong>{money(Number(x.product.price)*x.quantity)}</strong></div>)}<div className="total"><span>Subtotal</span><b>{money(total)}</b></div><p className="fine">Payment is arranged directly with P&amp;M SHOES after order confirmation. Online card payments are not connected yet.</p><button className="button full" onClick={() => {setCartOpen(false);setCheckout(true);}}>CONTINUE TO CHECKOUT ↗</button></>}</aside></div>}
    {checkout && <div className="shade" onMouseDown={e => {if(e.target===e.currentTarget)setCheckout(false);}}><section className="checkout"><div className="drawerHead"><h2>Checkout details</h2><button onClick={() => setCheckout(false)}>×</button></div><p className="fine">Your order is submitted as pending. We will contact you to confirm payment and collection details.</p><form onSubmit={placeOrder}><label>Full name<input name="name" required placeholder="Your full name"/></label><label>Email address<input name="email" type="email" required placeholder="you@example.com"/></label><label>Cellphone number<input name="phone" required placeholder="071 234 5678"/></label><label>PEP/PAXI collection point<input name="point" required placeholder="Branch name and town"/></label><label>Payment preference<select name="payment"><option value="EFT">EFT (details confirmed after order)</option><option value="Online card">Online card (coming soon)</option></select></label><div className="total"><span>Order total</span><b>{money(total)}</b></div><button className="button full" type="submit" disabled={saving}>{saving?"SAVING ORDER...":"PLACE ORDER"}</button></form></section></div>}
  </main>;
}
