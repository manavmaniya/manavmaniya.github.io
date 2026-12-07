import { readData, writeData, createId } from './local-store.js';
import React, { useEffect, useState } from 'react';
import {
  Utensils, Menu, Phone, ArrowRight, Leaf, Clock, Heart, ChevronRight,
  LayoutDashboard, Plus, Pencil, Trash2, X, RefreshCw, ShoppingCart
} from 'lucide-react';

const categories = [
  ['Breakfast', 'breakfast.jpg', 'Start your day with fresh, homely breakfast.'],
  ['Lunch', 'lunch.jpg', 'Balanced meals prepared with care.'],
  ['Dinner', 'dinner.jpg', 'Comforting food for your evening.'],
];

export default function App() {
  const [plans, setPlans] = useState([]);
  const [api, setApi] = useState('');
  const [admin, setAdmin] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const loadPlans = () => {
    try {
      setPlans(readData('plans').filter(p => p.active !== false));
      setApi('');
    } catch {
      setApi('Could not load local meal plans.');
    }
  };
  useEffect(() => { loadPlans(); }, []);

  const goToSection = (sectionId) => (event) => {
    event?.preventDefault();
    setMobileMenuOpen(false);
    // Use explicit offset for the sticky navigation so the section heading remains visible.
    const section = document.getElementById(sectionId);
    if (section) {
      const top = section.getBoundingClientRect().top + window.scrollY - 92;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
    window.history.replaceState(null, '', `#${sectionId}`);
  };

  if (admin) return <AdminPanel onExit={() => setAdmin(false)} />;

  return (
    <>
      <header className="nav">
        <a className="brand" href="#home" onClick={goToSection('home')}>
          <span className="brand-icon"><Utensils /></span>
          <span>tiffin<span className="brand-accent">box</span><small>HOMELY FOOD, EVERY DAY</small></span>
        </a>
        <nav className={`nav-links ${mobileMenuOpen ? 'open' : ''}`} aria-label="Main navigation">
          <a href="#home" onClick={goToSection('home')}>Home</a>
          <a href="#plans" onClick={goToSection('plans')}>Meal Plans</a>
          <a href="#menu" onClick={goToSection('menu')}>Menu</a>
          <a href="#about" onClick={goToSection('about')}>About</a>
          <a href="#contact" onClick={goToSection('contact')}>Contact</a>
        </nav>
        <a className="nav-btn" href="#plans" onClick={goToSection('plans')}>Explore plans <ArrowRight size={17} /></a>
        <button className="admin-entry" onClick={() => setAdmin(true)}><LayoutDashboard size={16} /> Admin</button>
        <button className="mobile-menu" aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)}>
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-copy">
            <div className="tag"><Leaf size={15} /> FRESH · HOMELY · DELIVERED</div>
            <h1>No time to cook?<br /><em>We’ve got you.</em></h1>
            <p>Nutritious, hot, freshly prepared tiffin meals delivered straight to your doorstep. Skip the kitchen stress and enjoy the taste of home.</p>
            <div className="hero-actions">
              <a className="primary" href="#plans" onClick={goToSection('plans')}>Explore meal plans <ArrowRight /></a>
              <a className="secondary" href="#menu" onClick={goToSection('menu')}>Browse menu</a>
            </div>
            <div className="hero-note"><Heart size={16} /> Made with care, delivered with love.</div>
          </div>
          <div className="hero-art"><div className="plate"><div className="plate-food">🍛</div></div><div className="floating f1">🥗 Fresh every day</div><div className="floating f2">🏡 Homely taste</div></div>
        </section>

        <section className="features"><div><Leaf /><b>Fresh ingredients</b><span>Every meal, every day</span></div><div><Clock /><b>Convenient delivery</b><span>On your schedule</span></div><div><Heart /><b>Homely goodness</b><span>Comfort in every bite</span></div></section>

        <section className="section" id="plans">
          <div className="section-heading"><div className="tag">FLEXIBLE FOOD OPTIONS</div><h2>Choose your <em>meal plan</em></h2><p>Order for today or make meal time effortless all month.</p></div>
          <div className="plan-cards">
            <article className="plan-card"><div className="card-emoji">🍱</div><span className="pill">FLEXIBLE</span><h3>Daily Plans</h3><p>Order breakfast, lunch, or dinner individually whenever you need.</p><a href="#menu" onClick={goToSection('menu')}>Explore daily menu <ChevronRight /></a></article>
            <article className="plan-card featured"><div className="card-emoji">📦</div><span className="pill">BEST VALUE</span><h3>Monthly Plans</h3><p>Basic, Standard, Premium and customized packages for everyday meals.</p><a href="#contact" onClick={goToSection('contact')}>View packages <ChevronRight /></a></article>
          </div>
          {api && <p className="api-note">{api}</p>}
          {plans.length > 0 && <div className="db-plans"><h3>Available Meal Plans</h3>{plans.map((plan) => <div key={plan._id} className="db-plan"><b>{plan.title}</b><span>{plan.description}</span><strong>₹{plan.price}</strong></div>)}</div>}
        </section>

        <section className="section menu-section" id="menu"><OrderMenu /></section>

        <section className="about" id="about"><div className="about-mark">🥘</div><div><div className="tag">YOUR DAILY FOOD PARTNER</div><h2>Home-style food.<br /><em>Without the hassle.</em></h2><p>We bring fresh, hygienic, nutritious home-cooked food to your doorstep across Kochi & Kakkanad. Enjoy the warmth of a home meal with the convenience of daily delivery.</p><a className="primary" href="#contact" onClick={goToSection('contact')}>Get in touch <ArrowRight /></a></div></section>

        <section className="contact" id="contact"><div><div className="tag">LET’S GET TOGETHER</div><h2>Ready for a taste<br />of <em>home?</em></h2><p>Reach out and we’ll help you choose the right meal plan.</p></div><div className="contact-box"><p><b>Address</b><br />Surat, Gujarat, India</p><p><b>Email</b><br /><a href="mailto:maniyamanavbhai32@gmail.com">maniyamanavbhai32@gmail.com</a></p><p><b>Phone</b><br /><a href="tel:+918160069006">+91 81600 69006</a></p></div></section>
      </main>
      <footer><div className="brand footer-brand">🍲 tiffin<span className="brand-accent">box</span></div><span>© 2026 Tiffinbox Techy Foodie Tern LLP. All rights reserved.</span><button className="footer-admin" onClick={() => setAdmin(true)}>Admin Panel</button></footer>
    </>
  );
}

const foodPhotos = {
  poha: 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=900&q=85',
  paratha: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85',
  idli: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=85',
  thali: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=85',
  veg: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85',
  paneer: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=85',
  dinner: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85',
  khichdi: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=900&q=85',
  special: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=85'
};
const orderMenuItems = [
  {id:'breakfast1',category:'Breakfast',name:'Poha',description:'Light poha with peanuts and lemon',price:50,emoji:'🥣',imageUrl:foodPhotos.poha},
  {id:'breakfast2',category:'Breakfast',name:'Aloo Paratha',description:'2 parathas with curd',price:90,emoji:'🫓',imageUrl:foodPhotos.paratha},
  {id:'breakfast3',category:'Breakfast',name:'Idli Sambhar',description:'3 idlis with sambhar and chutney',price:70,emoji:'🍽️',imageUrl:foodPhotos.idli},
  {id:'lunch1',category:'Lunch',name:'Gujarati Thali',description:'Rotli, sabji, dal, rice and salad',price:130,emoji:'🍱',imageUrl:foodPhotos.thali},
  {id:'lunch2',category:'Lunch',name:'Veg Meal',description:'Rice, 2 rotis, sabji and dal',price:120,emoji:'🥗',imageUrl:foodPhotos.veg},
  {id:'lunch3',category:'Lunch',name:'Paneer Meal',description:'Paneer sabji, 2 rotis, rice and dal',price:160,emoji:'🍛',imageUrl:foodPhotos.paneer},
  {id:'dinner1',category:'Dinner',name:'Gujarati Dinner',description:'Rotli, sabji, dal and rice',price:130,emoji:'🍲',imageUrl:foodPhotos.dinner},
  {id:'dinner2',category:'Dinner',name:'Khichdi Kadhi',description:'Comforting khichdi with kadhi',price:100,emoji:'🥘',imageUrl:foodPhotos.khichdi},
  {id:'dinner3',category:'Dinner',name:'Special Veg Thali',description:'Rotli, 2 sabji, dal, rice and sweet',price:180,emoji:'🍽️',imageUrl:foodPhotos.special}
];
const defaultMealPhoto = (item) => {
  const n=(item.name||'').toLowerCase();
  if(n.includes('poha')) return foodPhotos.poha;
  if(n.includes('paratha')) return foodPhotos.paratha;
  if(n.includes('idli')) return foodPhotos.idli;
  if(n.includes('paneer')) return foodPhotos.paneer;
  if(n.includes('khichdi')||n.includes('kadhi')) return foodPhotos.khichdi;
  if(n.includes('thali')) return foodPhotos.thali;
  if((item.category||'').toLowerCase()==='breakfast') return foodPhotos.paratha;
  if((item.category||'').toLowerCase()==='dinner') return foodPhotos.dinner;
  return foodPhotos.veg;
};;
function OrderMenu(){
 const [cart,setCart]=useState({}); const [category,setCategory]=useState('All'); const [checkout,setCheckout]=useState(false); const [notice,setNotice]=useState('');
 const [customer,setCustomer]=useState({customerName:'',phone:'',address:'',deliveryDate:'',notes:''});
 const [adminMeals,setAdminMeals]=useState([]); const [menuApiLoaded,setMenuApiLoaded]=useState(false);
 const loadAdminMeals=()=>{
   try {
     const plans=readData('plans');
     setAdminMeals(plans.filter(p=>p.active!==false&&p.showInMenu!==false).map(p=>({
       id:`plan-${p._id}`,
       category:p.menuCategory||'Lunch',
       name:p.title,
       description:p.description||'Freshly prepared meal',
       price:Number(p.price||0),
       emoji:p.emoji||'🍱',
       imageUrl:p.imageUrl||''
     })));
     setMenuApiLoaded(true);
   } catch {
     setNotice('Could not load local menu.');
   }
 };
 useEffect(()=>{loadAdminMeals();},[]);
 const menuItems=menuApiLoaded?adminMeals:orderMenuItems;
 const categories=['All','Breakfast','Lunch','Dinner']; const shown=menuItems.filter(i=>category==='All'||i.category===category);
 const count=Object.values(cart).reduce((a,b)=>a+b,0); const total=menuItems.reduce((sum,i)=>sum+i.price*(cart[i.id]||0),0);
 const change=(id,delta)=>setCart(prev=>({...prev,[id]:Math.max(0,(prev[id]||0)+delta)}));
 const place=async(e)=>{
   e.preventDefault();
   setNotice('');
   const items=menuItems.filter(i=>cart[i.id]).map(i=>`${i.name} x ${cart[i.id]} - INR ${i.price*cart[i.id]}`);

   if(!items.length){
     setNotice('Please add items to your cart first.');
     return;
   }

   try {
     const order={
       ...customer,
       _id:createId(),
       items,
       total,
       status:'Pending',
       createdAt:new Date().toISOString()
     };

     const orders=readData('orders');
     writeData('orders',[order,...orders]);

     setNotice(`Demo order saved on this device. Order ID: ${order._id}. No order has been sent.`);
     setCart({});
     setCustomer({customerName:'',phone:'',address:'',deliveryDate:'',notes:''});
     setCheckout(false);
   } catch(err){
     setNotice('Could not save local order: '+err.message);
   }
 };
 return <><div className="section-heading"><div className="tag">ORDER YOUR FOOD</div><h2>Choose your <em>menu</em></h2><p>Select your favourite meals, add them to cart and save a demo order in this browser.</p></div><div className="menu-order-toolbar"><div className="menu-tabs">{categories.map(c=><button key={c} className={category===c?'selected':''} onClick={()=>setCategory(c)}>{c}</button>)}</div><button className="cart-open" onClick={()=>setCheckout(true)}><ShoppingCart size={18}/> Cart ({count}) · ₹{total}</button></div><div className="order-food-grid">{shown.map(item=><article className="order-food-card" key={item.id}><div className="food-image-wrap"><img className="food-image" src={item.imageUrl || defaultMealPhoto(item)} alt={item.name} loading="lazy" onError={e=>{e.currentTarget.style.display='none';e.currentTarget.nextSibling.style.display='flex';}}/><div className="food-emoji image-fallback" style={{display:'none'}}>{item.emoji||'🍱'}</div></div><div className="food-category">{item.category}</div><h3>{item.name}</h3><p>{item.description}</p><div className="food-card-bottom"><b>₹{item.price}</b><div className="qty-controls"><button aria-label={`Decrease ${item.name}`} onClick={()=>change(item.id,-1)}>−</button><span>{cart[item.id]||0}</span><button aria-label={`Add ${item.name}`} onClick={()=>change(item.id,1)}>+</button></div></div></article>)}</div>{notice&&<div className="order-notice">{notice}</div>}{checkout&&<div className="checkout-backdrop" onClick={()=>setCheckout(false)}><div className="checkout-modal" onClick={e=>e.stopPropagation()}><div className="checkout-header"><div><h2>Your cart & checkout</h2><p>Confirm items and enter delivery details</p></div><button className="checkout-close" onClick={()=>setCheckout(false)} aria-label="Close checkout"><X/></button></div><div className="checkout-items">{menuItems.filter(i=>cart[i.id]).map(i=><div className="checkout-line" key={i.id}><span>{i.name} × {cart[i.id]}</span><b>₹{i.price*cart[i.id]}</b></div>)}{count===0&&<p>Cart is empty. Close this window and add meals.</p>}<div className="checkout-total"><b>Total</b><strong>₹{total}</strong></div></div><form className="checkout-form" onSubmit={place}><label>Full name<input required value={customer.customerName} onChange={e=>setCustomer({...customer,customerName:e.target.value})}/></label><label>Phone number<input required pattern="[0-9+ -]{8,15}" value={customer.phone} onChange={e=>setCustomer({...customer,phone:e.target.value})}/></label><label>Delivery address<textarea required rows="2" value={customer.address} onChange={e=>setCustomer({...customer,address:e.target.value})}/></label><label>Delivery date<input type="date" value={customer.deliveryDate} onChange={e=>setCustomer({...customer,deliveryDate:e.target.value})}/></label><label>Notes (optional)<textarea rows="2" value={customer.notes} onChange={e=>setCustomer({...customer,notes:e.target.value})}/></label><button className="place-order-btn" disabled={!count} type="submit">Place order · ₹{total}</button></form></div></div>}</>;
}


function StaffPanel(){
 const [staff,setStaff]=useState([]); const [busy,setBusy]=useState(false); const [message,setMessage]=useState(''); const [editing,setEditing]=useState(null);
 const blank={name:'',role:'',phone:'',salary:'',status:'Active'}; const [form,setForm]=useState(blank);
 const load=()=>{
   setBusy(true);
   try {
     setStaff(readData('staff'));
   } catch(err) {
     setMessage('Could not load local staff records: '+err.message);
   } finally {
     setBusy(false);
   }
 };
 useEffect(()=>{load();},[]);
 const edit=(person)=>{setEditing(person._id);setForm({name:person.name||'',role:person.role||'',phone:person.phone||'',salary:person.salary??'',status:person.status||'Active'});};
 const clear=()=>{setEditing(null);setForm(blank);};
 const save=async(e)=>{
   e.preventDefault();
   setMessage('');

   try {
     const records=readData('staff');
     const person={
       ...form,
       salary:Number(form.salary||0)
     };

     if(editing){
       if(!records.some(p=>p._id===editing)){
         throw new Error('Staff record not found.');
       }
       writeData('staff',records.map(p=>
         p._id===editing ? {...p,...person} : p
       ));
     } else {
       writeData('staff',[
         {...person,_id:createId(),createdAt:new Date().toISOString()},
         ...records
       ]);
     }

     setMessage(editing?'Staff details updated.':'Staff member added.');
     clear();
     load();
   } catch(err){
     setMessage(err.message);
   }
 };
 const remove=async(id)=>{
   if(!confirm('Delete this staff record?'))return;

   try {
     const records=readData('staff');

     if(!records.some(p=>p._id===id)){
       throw new Error('Staff record not found.');
     }

     writeData('staff',records.filter(p=>p._id!==id));

     if(editing===id)clear();

     setMessage('Staff record deleted.');
     load();
   } catch(err){
     setMessage(err.message);
   }
 };
 return <section className="admin-section"><div className="admin-section-head"><div><h2>Staff records</h2><p>Add staff members, update details or remove records.</p></div><button className="refresh-btn" onClick={load}><RefreshCw size={16}/> Reload</button></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Name</th><th>Role</th><th>Phone</th><th>Salary</th><th>Status</th><th>Actions</th></tr></thead><tbody>{staff.map(p=><tr key={p._id}><td><b>{p.name}</b></td><td>{p.role}</td><td>{p.phone||'—'}</td><td>₹{p.salary||0}</td><td><span className={p.status==='Active'?'status-active':'status-inactive'}>{p.status}</span></td><td className="admin-actions"><button title="Edit" onClick={()=>edit(p)}><Pencil size={16}/></button><button title="Delete" onClick={()=>remove(p._id)}><Trash2 size={16}/></button></td></tr>)}{!staff.length&&<tr><td colSpan="6" className="empty-table">{busy?'Loading staff…':'No staff records yet. Add a staff member below.'}</td></tr>}</tbody></table></div><div className="admin-section-head staff-form-head"><div><h2>{editing?'Edit staff member':'Add staff member'}</h2><p>Demo staff information saves on this device.</p></div>{editing&&<button className="cancel-edit" onClick={clear}>Cancel</button>}</div><form className="admin-plan-form" onSubmit={save}><label>Name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Staff full name"/></label><label>Role / Position<input required value={form.role} onChange={e=>setForm({...form,role:e.target.value})} placeholder="Cook, delivery, manager…"/></label><label>Phone<input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="Phone number"/></label><label>Monthly salary (₹)<input type="number" min="0" value={form.salary} onChange={e=>setForm({...form,salary:e.target.value})} placeholder="Salary"/></label><label>Status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option>Active</option><option>Inactive</option></select></label><div className="form-buttons"><button className="admin-save" type="submit">{editing?'Save changes':'Add staff'}</button><button className="cancel-edit" type="button" onClick={clear}>Clear</button></div></form>{message&&<p className="admin-message">{message}</p>}</section>
}


function OrdersPanel({orders,busy,message,filter,setFilter,reload,updateStatus,remove}){
 const pending=orders.filter(o=>o.status==='Pending').length, completed=orders.filter(o=>o.status==='Completed').length, cancelled=orders.filter(o=>o.status==='Cancelled').length;
 const filtered=filter==='All'?orders:orders.filter(o=>o.status===filter);
 const dateText=(d)=>d?new Date(d).toLocaleDateString():'—';
 return <section className="admin-section"><div className="admin-stats order-stats"><div><span>Total orders</span><strong>{orders.length}</strong><small>All customer orders</small></div><div><span>Pending</span><strong>{pending}</strong><small>Needs completion</small></div><div><span>Completed</span><strong>{completed}</strong><small>Finished orders</small></div><div><span>Cancelled</span><strong>{cancelled}</strong><small>Cancelled orders</small></div></div><div className="admin-section-head"><div><h2>Order Details</h2><p>Review customer, delivery, items, amount and status.</p></div><button className="refresh-btn" onClick={reload}><RefreshCw size={16}/> Reload</button></div><div className="order-filter-row"><label>Show status: <select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>Pending</option><option>Completed</option><option>Cancelled</option></select></label></div><div className="admin-table-wrap"><table className="admin-table order-table"><thead><tr><th>Customer</th><th>Contact / Address</th><th>Items</th><th>Delivery</th><th>Total</th><th>Status</th><th>Action</th></tr></thead><tbody>{filtered.map(o=><tr key={o._id}><td><b>{o.customerName}</b><small>{new Date(o.createdAt).toLocaleString()}</small></td><td>{o.phone||'—'}<small>{o.address||'Address not provided'}</small></td><td>{(o.items||[]).join(', ')||'—'}{o.notes&&<small>Note: {o.notes}</small>}</td><td>{dateText(o.deliveryDate)}</td><td><b>₹{Number(o.total||0).toLocaleString('en-IN')}</b></td><td><select className={`order-status-select ${String(o.status).toLowerCase()}`} value={o.status} onChange={e=>updateStatus(o._id,e.target.value)}><option>Pending</option><option>Completed</option><option>Cancelled</option></select></td><td><button className="cancel-edit" onClick={()=>remove(o._id)}>Delete</button></td></tr>)}{!filtered.length&&<tr><td colSpan="7" className="empty-table">{busy?'Loading orders…':'No orders found for this filter.'}</td></tr>}</tbody></table></div>{message&&<p className="admin-message">{message}</p>}<p className="admin-security-note">Demo orders are saved only in this browser. Status can be updated from Pending to Completed or Cancelled here.</p></section>
}

function AdminPanel({onExit}){
 const [panelTab,setPanelTab]=useState('plans');
 const [orders,setOrders]=useState([]); const [ordersBusy,setOrdersBusy]=useState(false); const [ordersMsg,setOrdersMsg]=useState(''); const [orderFilter,setOrderFilter]=useState('All');
 const loadOrders=()=>{
   setOrdersBusy(true);
   setOrdersMsg('');

   try {
     setOrders(readData('orders'));
   } catch(err){
     setOrdersMsg('Could not load local orders: '+err.message);
   } finally {
     setOrdersBusy(false);
   }
 };
 const updateOrderStatus=async(id,status)=>{
   try {
     if(!['Pending','Completed','Cancelled'].includes(status)){
       throw new Error('Invalid order status.');
     }

     const records=readData('orders');

     if(!records.some(o=>o._id===id)){
       throw new Error('Order not found.');
     }

     const updated=records.map(o=>
       o._id===id
         ? {...o,status,updatedAt:new Date().toISOString()}
         : o
     );

     writeData('orders',updated);
     setOrders(updated);
     setOrdersMsg('Order status updated.');
   } catch(e){
     setOrdersMsg(e.message);
   }
 };
 const deleteOrder=async(id)=>{
   if(!confirm('Delete this order?'))return;

   try {
     const records=readData('orders');

     if(!records.some(o=>o._id===id)){
       throw new Error('Order not found.');
     }

     const updated=records.filter(o=>o._id!==id);

     writeData('orders',updated);
     setOrders(updated);
     setOrdersMsg('Order deleted successfully.');
   } catch(e){
     setOrdersMsg(e.message);
   }
 };
 useEffect(()=>{if(panelTab==='orders')loadOrders();},[panelTab]);
 const [allPlans,setAllPlans]=useState([]); const [busy,setBusy]=useState(false); const [msg,setMsg]=useState(''); const [editing,setEditing]=useState(null);
 const blank={title:'',description:'',type:'daily',price:0,meals:'',menuCategory:'Lunch',emoji:'🍱',imageUrl:'',showInMenu:true,active:true};
 const [form,setForm]=useState(blank);
 const refresh=()=>{
   setBusy(true);
   setMsg('');

   try {
     const plans=readData('plans');
     setAllPlans(plans);

     if(plans.length===0){
       setMsg('No meal plans available. Create a new plan.');
     }
   } catch(err){
     setMsg('Could not load local meal plans: '+err.message);
   } finally {
     setBusy(false);
   }
 };
 useEffect(()=>{refresh();},[]);
 const startEdit=(plan)=>{setEditing(plan._id);setForm({title:plan.title,description:plan.description||'',type:plan.type||'daily',price:plan.price||0,meals:(plan.meals||[]).join(', '),menuCategory:plan.menuCategory||'Lunch',emoji:plan.emoji||'🍱',imageUrl:plan.imageUrl||'',showInMenu:plan.showInMenu!==false,active:plan.active!==false});};
 const reset=()=>{setEditing(null);setForm(blank);};
 const uploadImage=async(file)=>{
   if(!file)return;
   setMsg('Processing image...');

   try {
     const allowed=['image/jpeg','image/png','image/webp','image/gif'];

     if(!allowed.includes(file.type)){
       throw new Error('Select a JPG, PNG, WEBP or GIF image.');
     }

     if(file.size>1024*1024){
       throw new Error('Please select an image smaller than 1 MB.');
     }

     const imageUrl=await new Promise((resolve,reject)=>{
       const reader=new FileReader();
       reader.onload=()=>resolve(reader.result);
       reader.onerror=()=>reject(new Error('Could not read image.'));
       reader.readAsDataURL(file);
     });

     setForm(prev=>({...prev,imageUrl}));
     setMsg('Image ready. Save/Create plan to store it locally.');
   } catch(err){
     setMsg(err.message);
   }
 };
 const submit=async(e)=>{
   e.preventDefault();
   setMsg('');

   try {
     const payload={
       ...form,
       price:Number(form.price),
       meals:form.meals.split(',').map(x=>x.trim()).filter(Boolean)
     };

     if(!payload.title.trim()){
       throw new Error('Enter a meal plan title.');
     }

     if(!Number.isFinite(payload.price)||payload.price<0){
       throw new Error('Enter a valid price.');
     }

     const plans=readData('plans');

     if(editing){
       if(!plans.some(p=>p._id===editing)){
         throw new Error('Meal plan not found.');
       }

       writeData('plans',plans.map(p=>
         p._id===editing
           ? {...p,...payload,updatedAt:new Date().toISOString()}
           : p
       ));
     } else {
       writeData('plans',[
         {...payload,_id:createId(),createdAt:new Date().toISOString()},
         ...plans
       ]);
     }

     reset();
     refresh();
     setMsg(editing?'Plan updated successfully.':'New plan created.');
   } catch(err){
     setMsg(err.message);
   }
 };
 const remove=async(id)=>{
   if(!confirm('Delete this plan permanently?'))return;

   try {
     const plans=readData('plans');

     if(!plans.some(p=>p._id===id)){
       throw new Error('Meal plan not found.');
     }

     writeData('plans',plans.filter(p=>p._id!==id));

     if(editing===id)reset();

     refresh();
     setMsg('Plan deleted successfully.');
   } catch(e){
     setMsg(e.message);
   }
 };
 const activeCount=allPlans.filter(p=>p.active).length;
 return <div className="admin-shell"><aside className="admin-sidebar"><div className="admin-brand"><span>🍱</span><b>Tiffinbox</b><small>ADMIN</small></div><button className={`admin-side-link ${panelTab==='plans'?'active':''}`} onClick={()=>setPanelTab('plans')}><LayoutDashboard size={18}/> Meal Plans</button><button className={`admin-side-link ${panelTab==='staff'?'active':''}`} onClick={()=>setPanelTab('staff')}><Utensils size={18}/> Staff Panel</button><button className={`admin-side-link ${panelTab==='orders'?'active':''}`} onClick={()=>setPanelTab('orders')}><ShoppingCart size={18}/> Orders</button><div className="admin-side-bottom"><button onClick={onExit}><X size={17}/> Back to website</button></div></aside><main className="admin-main"><header className="admin-top"><div><span className="admin-kicker">ADMINISTRATION</span><h1>{panelTab==='plans'?'Meal Plans':panelTab==='staff'?'Staff Panel':'Order Details'}</h1><p>{panelTab==='plans'?'Manage your meal plans and website content.':panelTab==='staff'?'Manage staff details and employment status.':'Track customer orders and update Pending / Completed status.'}</p></div><button className="refresh-btn" onClick={refresh}><RefreshCw size={16}/> Refresh</button></header>{panelTab==='staff'?<StaffPanel/>:panelTab==='orders'?<OrdersPanel orders={orders} busy={ordersBusy} message={ordersMsg} filter={orderFilter} setFilter={setOrderFilter} reload={loadOrders} updateStatus={updateOrderStatus} remove={deleteOrder}/>:<><div className="admin-stats"><div><span>Total meal plans</span><strong>{allPlans.length}</strong><small>Plans saved in this browser</small></div><div><span>Active plans</span><strong>{activeCount}</strong><small>Visible to customers</small></div><div><span>Inactive plans</span><strong>{allPlans.length-activeCount}</strong><small>Hidden from customers</small></div></div><section className="admin-section"><div className="admin-section-head"><div><h2>Meal plans & menu entries</h2><p>All customer-menu entries appear here. Edit or delete each item individually.</p></div><button className="admin-add" onClick={()=>{reset();document.getElementById('plan-form')?.scrollIntoView({behavior:'smooth'});}}><Plus size={17}/> Add plan</button></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Plan name</th><th>Type</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead><tbody>{allPlans.map(p=><tr key={p._id}><td>{p.imageUrl&&<img className="admin-plan-thumb" src={p.imageUrl} alt={p.title}/>}<b>{p.title}</b><small>{p.description}</small></td><td>{p.type}</td><td>₹{p.price}</td><td><span className={p.active?'status-active':'status-inactive'}>{p.active?'Active':'Inactive'}</span></td><td className="admin-actions"><button className="plan-edit-btn" title="Edit this meal plan" onClick={()=>{startEdit(p);document.getElementById('plan-form')?.scrollIntoView({behavior:'smooth'});}}><Pencil size={15}/> Edit</button><button title="Delete" onClick={()=>remove(p._id)}><Trash2 size={16}/></button></td></tr>)}{!allPlans.length&&<tr><td colSpan="5" className="empty-table">{busy?'Loading plans…':'No plans yet. Add your first plan below.'}</td></tr>}</tbody></table></div></section><section className="admin-section admin-form-section" id="plan-form"><div className="admin-section-head"><div><h2>{editing?'Edit meal plan':'Add a meal plan'}</h2><p>Changes save in this browser</p></div>{editing&&<button className="cancel-edit" onClick={reset}>Cancel edit</button>}</div><form className="admin-plan-form" onSubmit={submit}><label>Plan title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Monthly Lunch Plan"/></label><label>Type<select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="daily">Daily</option><option value="monthly">Monthly</option><option value="custom">Custom</option></select></label><label>Price (₹)<input type="number" min="0" required value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/></label><label className="wide">Description<textarea rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Describe what is included"/></label><label className="wide">Meals (comma separated)<input value={form.meals} onChange={e=>setForm({...form,meals:e.target.value})} placeholder="Breakfast, Lunch, Dinner"/></label><label>Customer menu category<select value={form.menuCategory} onChange={e=>setForm({...form,menuCategory:e.target.value})}><option>Breakfast</option><option>Lunch</option><option>Dinner</option></select></label><label>Food emoji<input value={form.emoji} onChange={e=>setForm({...form,emoji:e.target.value})} placeholder="🍛"/></label><label className="wide">Food image URL (optional)<input value={form.imageUrl} onChange={e=>setForm({...form,imageUrl:e.target.value})} placeholder="Paste image URL or upload below"/></label><label className="wide">Upload food image<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={e=>uploadImage(e.target.files?.[0])}/><small>JPG, PNG, WEBP or GIF · Max 1 MB</small></label>{form.imageUrl&&<div className="image-preview wide"><img src={form.imageUrl} alt="Meal preview"/><button type="button" className="cancel-edit" onClick={()=>setForm({...form,imageUrl:''})}>Remove image</button></div>}<label className="admin-checkbox"><input type="checkbox" checked={form.showInMenu} onChange={e=>setForm({...form,showInMenu:e.target.checked})}/> Show this meal in customer order menu</label><label className="admin-checkbox"><input type="checkbox" checked={form.active} onChange={e=>setForm({...form,active:e.target.checked})}/> Active (visible on customer website)</label><div className="form-buttons"><button className="admin-save" type="submit">{editing?'Save changes':'Create plan'}</button><button className="cancel-edit" type="button" onClick={reset}>Clear form</button></div></form>{msg&&<p className="admin-message">{msg}</p>}</section><p className="admin-security-note">Demo admin panel: changes are saved only in this browser and are not shared with other devices.</p></>}</main></div>
}














