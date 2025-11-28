const products = [
  { name: "Smartphone", image: "ipo.jpg", price: 499 },
  { name: "Wireless Headphones", image: "head.jpg", price: 99 },
  { name: "Wireless airpods", image: "airpod.jpg", price: 99 },
  { name: "Smartwatch", image: "watch.webp", price: 199 },
  { name: "Laptop", image: "lap.jpg", price: 899 },
  { name: "Laptop", image: "lap2.jpg", price: 900 },
  { name: "Laptop", image: "acer.png", price: 1000 },
  { name: "Phone", image: "as.jpg", price: 1200 },
  { name: "Phone", image: "phone1.jpg", price: 1400 },
  { name: "Laptop", image: "pc1.jpg", price: 1450 },
  { name: "Laptop", image: "pc2.jpg", price: 1250 },
  { name: "Laptop", image: "pc3.jpg", price: 1150 },
  { name: "Laptop", image: "pc4.avif", price: 1050 },
  { name: "Keyboard", image: "key1.jpg", price: 1400 },
  { name: "Keyboard", image: "sto.jpg", price: 100 },
  { name: "Design", image: "lo.jpg", price: 50 },
  { name: "Design", image: "jo.jfif", price: 50 },
];

const productGrid = document.getElementById('productGrid');

products.forEach(product => {
  const card = document.createElement('div');
  card.className = 'product-card';
  card.innerHTML = `
    <img src="${product.image}" alt="${product.name}" />
    <h3>${product.name}</h3>
    <p>$${product.price}</p>
    <button onclick="addToCart('${product.name}', ${product.price})">Add to Cart</button>
  `;
  productGrid.appendChild(card);
});

function addToCart(name, price) {
  alert(name + " added to cart!");
}
