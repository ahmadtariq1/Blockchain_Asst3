// Deploy helper that prints both the contract address and deployment tx hash.
const hre = require("hardhat");

async function main() {
  const SupplyChain = await hre.ethers.getContractFactory(
    "AhmadAbdulRehman_SupplyChain"
  );

  const supplyChain = await SupplyChain.deploy();
  const deployTx = supplyChain.deploymentTransaction();

  console.log("Deploy tx hash:", deployTx.hash);
  await supplyChain.waitForDeployment();
  console.log("Contract address:", await supplyChain.getAddress());
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
