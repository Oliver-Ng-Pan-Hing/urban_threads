import { app, auth, db, getDocs, collection } from "./firebase.js"
import { doc, setDoc, getDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";


class App {
    constructor(){
    // current user
    this.currentUser = null;
    
    // all products
    this.allProducts = []

    //menu-icon-container variable for exapnding
    this.$menuIconContainer = document.querySelector(".menu-icon-container")
    this.$navMiddle = document.querySelector(".nav-middle")
    this.$menuNav = document.querySelector(".menu_nav")

    // basket/cart
    this.basket = []
    this.$basketButton = document.querySelector(".cart-button")
    this.$cartSummaryContainer = document.querySelector(".cart_total")
    console.log(this.$basketButton)

    //delete button
    this.$cartContainer = document.querySelector(".cart_product_container") 
    this.$deleteButton = document.querySelector(".remove_from_basket")

    this.$welcomeModal = document.querySelector(".welcome_modal")
    this.$welcomeModalMessage = document.querySelector(".welcome_modal_text")

    // listening to a user being signed in
        onAuthStateChanged(auth, (user) => {
          
        if (user) {
            this.currentUser = user
            // console.log("Current user's ID: ", user.uid, user.email);
            
            this.$welcomeModal.style.display = "flex";
            this.$welcomeModalMessage.innerHTML = `<p>${user.email}</p>, <p>Welcome to Urban Threads.</p>`;

            const userDocument = doc(db, "Users", user.uid)
            setDoc(userDocument, {
                email: user.email
            }, {merge: true})


        } else {
            this.currentUser = null
            this.$welcomeModal.style.display = "none";
            console.log("No user signed in.")
        }

        // render what's in the basket
        const selectedUserDocument = doc(db, "Users", this.currentUser.uid)
        const selectedUserCart = collection(selectedUserDocument, "Cart")
           
        getDocs(selectedUserCart).then((snapshot) => {
            snapshot.docs.forEach((doc) => {
                let selectedProductData = doc.data()
                console.log(doc.data())

                this.renderInBasket(selectedProductData);
            })
        })           

        });

    // incorrectModal
        this.$incorrectModal = document.querySelector(".incorrect_login_modal")
        this.$incorrectSignUpModal = document.querySelector(".incorrect_sign_up_modal")
        this.$hasAccount = document.getElementById("has_account")

    // add modal
        this.$addedModal = document.querySelector(".added_modal")
        this.$addedModalMessage = document.querySelector(".added_modal_message")

    // buttons
        this.$loginButton = document.getElementById("login_button")
        this.$signUpButton = document.getElementById("sign_up_button")
        this.$signOutButton = document.getElementById("sign_out")  
        this.$signOutButton2 = document.getElementById("sign_out2")  

        
    // signOut
         if(this.$signOutButton){
         this.$signOutButton.addEventListener("click", (event) => {
               this.signOut()
        })}

        if(this.$signOutButton2){
         this.$signOutButton2.addEventListener("click", (event) => {
               this.signOut()
        })}

    //productOuterContainer
        this.$productOuterContainer = document.querySelector(".product_outer_container")
    //cartProductContainer
        this.$cartProductContainer = document.querySelector(".cart_product_container")

    // grabbing data from firestore
        getDocs(collection(db, "Products")).then((snapshot) => {
            snapshot.docs.forEach((doc) => {
               
               this.allProducts.push(doc.data())
            
               this.renderInShop(doc)
            });
        }) 

    // event listener
        this.addEventListeners()          
    } 

    //event listeners
    addEventListeners(){
        if(this.$signUpButton){
        this.$signUpButton.addEventListener("click", (event) => {
            this.createAccount(event)   
        })}

        if(this.$loginButton){
        this.$loginButton.addEventListener("click", (event) => {
            this.login(event)   
        })}
        
        if(this.$productOuterContainer){
        this.$productOuterContainer.addEventListener("click", (event) => {
             
            if(event.target.classList.contains("add_to_basket")){
                const productId = event.target.dataset.productId     
                this.addToBasket(productId)
                this.displayAddModal(productId)
            }
        })}

        if(this.$cartContainer){
        this.$cartContainer.addEventListener("click", (event) => {
             console.log("deletiiiing")
            if(event.target.classList.contains("remove_from_basket")){
                const productId = event.target.dataset.productId     
                this.removeFromBasket(productId)
                // window.location.reload()
            }
        })}

        if(getComputedStyle(this.$menuIconContainer).display === "flex"){
            this.$menuIconContainer.addEventListener("click", (event) => {                           
                this.expandNav()
        })  
        }

        document.addEventListener("click", (event) => {

        if (!this.$menuIconContainer.contains(event.target)) {
            this.$menuNav.style.display = "none"
        }

        })
    }

    expandNav(){        
        this.$menuNav.style.display = "flex"      
    }

    displayAddModal(productId){
        const selectedProduct = this.allProducts.find((product) => {
            return product.id === productId
        })

        this.$addedModal.style.display = "flex"
        this.$addedModalMessage.innerHTML = `1 <span>${selectedProduct.title}</span> has been added to your basket!<span class="material-symbols-outlined bob_icon">check_circle</span>`

        setTimeout(() => {
            this.$addedModal.style.display = "none"
        }, 6000)
    }    

     addToBasket(productId){
        const selectedProduct = this.allProducts.find((product) => {
            return product.id === productId
        })

        this.basket.push(selectedProduct)    
        
        const userDocument = doc(db, "Users", this.currentUser.uid)

        const userCartCollection = collection(userDocument, "Cart")

        const userUniqueProductDocument = doc(userCartCollection, selectedProduct.id)

        getDoc(userUniqueProductDocument).then((snapshot) => {

        if(snapshot.exists()){

            const existingProduct = snapshot.data()
            const newProductQuantity = existingProduct.quantity + 1
            setDoc(userUniqueProductDocument, {
            quantity: newProductQuantity
        }, {merge: true})

        } else{
            setDoc(userUniqueProductDocument, {
            product: selectedProduct,
            quantity: 1
        })
        }        

        })        
    }

   removeFromBasket(productId){

        let removingUserDocument = doc(db, "Users", this.currentUser.uid)
        let removingUserCart = collection(removingUserDocument, "Cart")
        let selectedRemovingDocument = doc(removingUserCart, productId)

        getDoc(selectedRemovingDocument).then((snapshot) => {

            if(snapshot.exists()){

                let productData = snapshot.data()

                if(productData.quantity === 1){

                    deleteDoc(selectedRemovingDocument).then(() => {
                        window.location.reload()
                    })

                } else {

                    let newQuantity = productData.quantity - 1

                    setDoc(selectedRemovingDocument, {
                        quantity: newQuantity
                    }, {merge: true}).then(() => {
                        window.location.reload()
                    })
                }
            }
        })
    }

    createAccount(event){
        event.preventDefault()

        this.$incorrectSignUpModal.innerHTML = "";
        this.$incorrectModal.innerHTML = "";
        this.$hasAccount.innerHTML = "";

        this.$email = document.getElementById("email_input").value
        this.$password = document.getElementById("password_input").value

        if((this.$email.includes("@")) && (this.$password.length >= 6)){
            createUserWithEmailAndPassword(auth, this.$email, this.$password).then((userCredential) => {
            window.location.href = "index.html"   
        }).catch((error) => {
            if (error.code === "auth/email-already-in-use") {
                this.$hasAccount.innerHTML = `An account with this email already exists.`    
            
        } else{
            alert(error.message)
        }            

        })} else {
            this.$incorrectSignUpModal.innerHTML = `<p>Enter a valid email.</p> <p>Password must be atleast 6 characters long.</p>`
        }
    }   

    login(event){
        event.preventDefault()

        this.$incorrectSignUpModal.innerHTML = "";
        this.$incorrectModal.innerHTML = "";
        this.$hasAccount.innerHTML = "";

        this.$email = document.getElementById("email_input").value
        this.$password = document.getElementById("password_input").value
        signInWithEmailAndPassword(auth, this.$email, this.$password).then(() => {
            window.location.href = "index.html"          
        }).catch((error) => {

            if ((error.code === "auth/user-not-found") || (error.code === "auth/wrong-password") || (error.code === "auth/invalid-credential")) {
                this.$incorrectModal.innerHTML = `<p>Incorrect email or password.</p> <p>Do you need to click Sign Up below?</p>`
            } else {
                this.$incorrectModal.innerHTML = `<p>Incorrect email or password.</p> <p>Do you need to click Sign Up below?</p>`
            }

        })
    }

    signOut(event){  
            signOut(auth).then(() => {
                console.log("user signed out")
                window.location.href='index.html'    
            })
            .catch((error) => alert(error.message))      

    }

    renderInShop(doc){
        if(this.$productOuterContainer){
        this.$productOuterContainer.innerHTML +=
        `<div class="product_container">
            <div id="${doc.id}" class="product_image" style="background-image: url(${doc.data().imageURL});"></div>
            <div class="product_details">
                <h1 class="product_title">${doc.data().title}</h1>
                <h3 class="product_description">${doc.data().description}</h3>
            </div>
            <div class="product_price">$${doc.data().price}</div>
            <div class="product_category"> Category: ${doc.data().category}</div>
            <button class="add_to_basket" data-product-id="${doc.id}">Add to Basket</button>
        </div>` 
        }               
    }

    renderInBasket(selectedProductData){
        this.basket.push(selectedProductData)

        console.log(this.basket)

        this.$cartProductContainer.innerHTML = this.basket.map((eachProduct) => {
            return     `<div class="product_container">
                            <div class="product_image" style="background-image: url(${eachProduct.product.imageURL})"></div>
                            <div class="product_details">
                                <h1 class="product_title">${eachProduct.product.title}</h1>
                                <h3 class="product_description">${eachProduct.product.description}</h3>
                            </div>                            
                            <div class="product_price">$${eachProduct.product.price}</div>
                            <div class="product_category"> Category: ${eachProduct.product.category}</div>
                            <div class="product_amount"> Quantity: ${eachProduct.quantity}</div>
                            <button class="remove_from_basket" data-product-id="${eachProduct.product.id}">Remove from cart</button>
                        </div> `
        }).join("")

        let cartItems = this.basket.reduce((total, eachProduct) => {
            return total + eachProduct.quantity
        }, 0)

        let cartTotal = this.basket.reduce((total, eachProduct) => {
            return (total + (eachProduct.product.price * eachProduct.quantity))
        }, 0)

        this.$cartSummaryContainer.innerHTML = ` <div class="total_items">Total: ${cartItems} items</div>
                                                 <div class="total_price"> Total Price: $${cartTotal.toFixed(2)}</div>`       
    }   
}

const myApp = new App()
