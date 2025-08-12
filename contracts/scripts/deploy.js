const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Starting Credify contract deployment...");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);

  // Check deployer balance
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(balance), "ETH");

  // Deploy the CredifyCertificate contract
  console.log("\n📜 Deploying CredifyCertificate contract...");
  
  const CredifyCertificate = await ethers.getContractFactory("CredifyCertificate");
  const credifyCertificate = await CredifyCertificate.deploy(deployer.address);
  
  await credifyCertificate.waitForDeployment();
  const contractAddress = await credifyCertificate.getAddress();
  
  console.log("✅ CredifyCertificate deployed to:", contractAddress);

  // Set up demo authorized issuers
  console.log("\n🏛️ Setting up demo authorized issuers...");
  
  // Demo university addresses (from Hardhat's default accounts)
  const demoIssuers = [
    "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", // MIT demo address
    "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", // Stanford demo address
  ];

  for (const issuer of demoIssuers) {
    console.log(`📋 Authorizing issuer: ${issuer}`);
    const tx = await credifyCertificate.addAuthorizedIssuer(issuer);
    await tx.wait();
    console.log(`✅ Issuer ${issuer} authorized`);
  }

  // Verify contract deployment
  console.log("\n🔍 Verifying deployment...");
  
  const totalSupply = await credifyCertificate.totalSupply();
  console.log("📊 Total supply:", totalSupply.toString());
  
  const isIssuer1Authorized = await credifyCertificate.isAuthorizedIssuer(demoIssuers[0]);
  const isIssuer2Authorized = await credifyCertificate.isAuthorizedIssuer(demoIssuers[1]);
  
  console.log("🏛️ MIT authorized:", isIssuer1Authorized);
  console.log("🏛️ Stanford authorized:", isIssuer2Authorized);

  // Save deployment info
  const deploymentInfo = {
    contractAddress,
    deployer: deployer.address,
    network: "localhost",
    blockNumber: await ethers.provider.getBlockNumber(),
    timestamp: new Date().toISOString(),
    authorizedIssuers: demoIssuers,
    abi: CredifyCertificate.interface.formatJson()
  };

  console.log("\n📋 Deployment Summary:");
  console.log("=".repeat(50));
  console.log("Contract Address:", contractAddress);
  console.log("Deployer:", deployer.address);
  console.log("Network:", "Hardhat Local");
  console.log("Authorized Issuers:", demoIssuers.length);
  console.log("=".repeat(50));

  // Instructions for frontend
  console.log("\n🔧 Frontend Configuration:");
  console.log("Add this to your .env file:");
  console.log(`VITE_CONTRACT_ADDRESS=${contractAddress}`);
  console.log(`VITE_HARDHAT_NETWORK_URL=http://127.0.0.1:8545`);

  console.log("\n✨ Deployment completed successfully!");
  
  return {
    contract: credifyCertificate,
    address: contractAddress,
    deployer: deployer.address
  };
}

// Handle deployment errors
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  });

module.exports = main;