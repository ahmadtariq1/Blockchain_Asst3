const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AhmadAbdulRehman_SupplyChain", function () {
  async function deployFixture() {
    const [manufacturer, distributor, retailer, customer] = await ethers.getSigners();

    const SupplyChain = await ethers.getContractFactory("AhmadAbdulRehman_SupplyChain");
    const sc = await SupplyChain.connect(manufacturer).deploy();
    await sc.waitForDeployment();

    // contract owner is manufacturer by default; assign roles
    await sc.assignRole(distributor.address, 2); // Distributor
    await sc.assignRole(retailer.address, 3); // Retailer
    await sc.assignRole(customer.address, 4); // Customer

    return { sc, manufacturer, distributor, retailer, customer };
  }

  it("registers product (manufacturer only) and records history", async function () {
    const { sc, manufacturer } = await deployFixture();

    const tx = await sc.connect(manufacturer).registerProduct("Phone", "Model X");
    const receipt = await tx.wait();

    const productId = receipt.logs
      .map((l) => {
        try {
          return sc.interface.parseLog(l);
        } catch {
          return null;
        }
      })
      .filter(Boolean)
      .find((e) => e.name === "ProductRegistered").args.productId;

    const p = await sc.getProduct(productId);
    expect(p.name).to.equal("Phone");
    expect(p.currentOwner).to.equal(manufacturer.address);
    expect(p.status).to.equal(0); // Manufactured

    const hist = await sc.getProductHistory(productId);
    expect(hist.length).to.equal(1);
  });

  it("enforces transfer order Manufacturer->Distributor->Retailer->Customer", async function () {
    const { sc, manufacturer, distributor, retailer, customer } = await deployFixture();

    const tx = await sc.connect(manufacturer).registerProduct("Milk", "1L");
    const receipt = await tx.wait();
    const productId = receipt.logs
      .map((l) => {
        try {
          return sc.interface.parseLog(l);
        } catch {
          return null;
        }
      })
      .filter(Boolean)
      .find((e) => e.name === "ProductRegistered").args.productId;

    await expect(
      sc.connect(manufacturer).transferProduct(productId, retailer.address, "skip")
    ).to.be.revertedWith("Must transfer to Distributor");

    await sc.connect(manufacturer).transferProduct(productId, distributor.address, "to dist");
    await sc.connect(distributor).transferProduct(productId, retailer.address, "to retail");
    await sc.connect(retailer).transferProduct(productId, customer.address, "to customer");

    const p = await sc.getProduct(productId);
    expect(p.currentOwner).to.equal(customer.address);
    expect(p.status).to.equal(2); // Delivered

    const hist = await sc.getProductHistory(productId);
    expect(hist.length).to.equal(4);
  });
});
