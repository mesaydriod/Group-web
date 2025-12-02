


 
    /* ------------------ HERO BACKGROUND IMAGES ------------------ */

    const heroImages = [
      "ipo.jpg",
      "head.jpg",
      "airpod.jpg",
      "watch.webp",
      "lap.jpg",
      "lap2.jpg",
      "acer.jpg",
      "as.jpg",
      "phone1.jpg",
      "pc1.jpg",
      "pc2.jpg",
      "pc3.jpg",
      "pc4.avif",
      "key1.jpg",
      "sto.jpg",
      "lo.jpg"
    ];

    let lastIndex = -1;
    let isBg1Visible = true;

    const bg1 = document.getElementById("bg1");
    const bg2 = document.getElementById("bg2");

    function getRandomImage() {
      let index;
      do {
        index = Math.floor(Math.random() * heroImages.length);
      } while (index === lastIndex);
      lastIndex = index;
      return heroImages[index];
    }

    bg1.style.backgroundImage = `url('${getRandomImage()}')`;

    function changeBackground() {
      const nextImage = getRandomImage();

      if (isBg1Visible) {
        bg2.style.backgroundImage = `url('${nextImage}')`;
        bg2.classList.add("active");
        bg1.classList.remove("active");
      } else {
        bg1.style.backgroundImage = `url('${nextImage}')`;
        bg1.classList.add("active");
        bg2.classList.remove("active");
      }

      isBg1Visible = !isBg1Visible;
    }

    // Change every 5 seconds (5000ms)
    setInterval(changeBackground, 5000);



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
