const products = [
  { name: "Smartphone", image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9", price: 499 },
  { name: "Wireless Headphones", image: "https://images.unsplash.com/photo-1583394838336-acd977736f90", price: 99 },
  { name: "Smartwatch", image: "https://north511.com/cdn/shop/files/stella-xs-smartwatch-3514889.png?v=1758860106&width=990", price: 199 },
  { name: "Laptop", image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8", price: 899 },
  { name: "Laptop", image: "https://wallpapers.com/images/featured/laptop-murjp1nk4lp1idlt.jpg", price: 900 },
  { name: "Laptop", image: "https://osiriss.lv/image/cache/catalog/a_image/products/6/7/6/2/8/4/7651c16511808e82859589899f650dfd/440x440-1000x1000.png", price: 1000 },
  { name: "Phone", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRkrbp7lr2dkmAFJXPMFWAt-XorZAHI67rQ3o8iswUqnSmVF89zU9RUIy81oZeDkut_k34", price: 1200 },
  { name: "Phone", image: "phone1.jpg", price: 1400 },
  { name: "Laptop", image: "pc1.jpg", price: 1450 },
  { name: "Laptop", image: "pc2.jpg", price: 1250 },
  { name: "Laptop", image: "pc3.jpg", price: 1150 },
  { name: "Laptop", image: "pc4.avif", price: 1050 },
  { name: "Keyboard", image: "key1.jpg", price: 1400 },
  { name: "Keyboard", image: "sto.jpg", price: 100 },
  { name: "Design", image: "lo.jpg", price: 50 },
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
