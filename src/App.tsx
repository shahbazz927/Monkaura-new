/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Features from "./components/Features";
import ProductCatalog from "./components/ProductCatalog";
import AlluloseStory from "./components/AlluloseStory";
import RecipeCalculator from "./components/RecipeCalculator";
import About from "./components/About";
import FAQ from "./components/FAQ";
import ContactForm from "./components/ContactForm";
import CartDrawer from "./components/CartDrawer";
import CheckoutModal from "./components/CheckoutModal";
import Footer from "./components/Footer";
import { PageLoader } from "./components/PageLoader";
import ProductSpotlight from "./components/ProductSpotlight";
import { Product, CartItem } from "./types";
import FloatingWhatsApp from "./components/FloatingWhatsApp";

export default function App() {
  const [currentPage, setCurrentPage] = useState<string>("home");
  const [isPageLoading, setIsPageLoading] = useState<boolean>(false);

  // Scroll to top on page transition & trigger beautiful loading bar
  useEffect(() => {
    setIsPageLoading(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    const timer = setTimeout(() => {
      setIsPageLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [currentPage]);

  // Cart state with standard localStorage sync
  const [cart, setCart] = useState<CartItem[]>(() => {
    const cached = localStorage.getItem("monkaura_cart");
    return cached ? JSON.parse(cached) : [];
  });
  
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("monkaura_cart", JSON.stringify(cart));
  }, [cart]);

  // Handler: Add item to cart
  const handleAddToCart = (product: Product, quantity: number) => {
    setCart(prev => {
      const existingIdx = prev.findIndex(item => item.product.id === product.id);
      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += quantity;
        return updated;
      }
      return [...prev, { product, quantity }];
    });
  };

  // Handler: Update quantity of a item in cart
  const handleUpdateCartQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveCartItem(productId);
      return;
    }
    setCart(prev =>
      prev.map(item =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  // Handler: Remove item from cart
  const handleRemoveCartItem = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  // Handler: Clear all cart items
  const handleClearCart = () => {
    setCart([]);
  };

  const renderActivePage = () => {
    switch (currentPage) {
      case "home":
        return (
          <motion.div
            key="home"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            <Hero
              onShopClick={() => setCurrentPage("products")}
              onStoryClick={() => setCurrentPage("allulose-story")}
            />
            <Features />
            <ProductSpotlight
              onAddToCart={handleAddToCart}
              onExploreAll={() => setCurrentPage("products")}
            />
            <FAQ />
          </motion.div>
        );
      case "products":
        return (
          <motion.div
            key="products"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <ProductCatalog onAddToCart={handleAddToCart} />
          </motion.div>
        );
      case "recipes":
        return (
          <motion.div
            key="recipes"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <RecipeCalculator />
          </motion.div>
        );
      case "allulose-story":
        return (
          <motion.div
            key="allulose-story"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <AlluloseStory />
          </motion.div>
        );
      case "about":
        return (
          <motion.div
            key="about"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <About />
          </motion.div>
        );
      case "contact":
        return (
          <motion.div
            key="contact"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <ContactForm />
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-brand-cream flex flex-col justify-between selection:bg-brand-mint selection:text-brand-green relative antialiased">
      {/* 0. Top Page Loader */}
      <PageLoader isLoading={isPageLoading} />

      {/* 1. Header */}
      <Header 
        cart={cart} 
        onOpenCart={() => setIsCartOpen(true)} 
        currentPage={currentPage}
        onPageChange={setCurrentPage}
      />

      {/* Main Page Segments */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          {renderActivePage()}
        </AnimatePresence>
      </main>

      {/* 10. Footer Section */}
      <Footer onPageChange={setCurrentPage} />

      {/* 11. Sliding shopping cart drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      {/* 12. Complete WhatsApp Checkout portal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        onClearCart={handleClearCart}
      />

      {/* 13. Floating WhatsApp quick connection */}
      <FloatingWhatsApp />
    </div>
  );
}
