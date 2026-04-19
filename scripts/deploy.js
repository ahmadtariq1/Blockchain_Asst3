async function main() {
  const hre = require("hardhat");
  const SupplyChain = await hre.ethers.getContractFactory(
    "AhmadAbdulRehman_SupplyChain"
  );
  const supplyChain = await SupplyChain.deploy();
  await supplyChain.waitForDeployment();

  const address = await supplyChain.getAddress();
  console.log("AhmadAbdulRehman_SupplyChain deployed to:", address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
