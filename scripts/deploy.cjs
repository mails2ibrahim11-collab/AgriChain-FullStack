const { ethers } = require("hardhat");

async function main() {
  const [owner, otherAccount] = await ethers.getSigners();

  console.log("Deploying contract with account:", owner.address);

  const factory = await ethers.getContractFactory("SupplyChain");
  const sc = await factory.deploy();
  await sc.waitForDeployment();

  const address = await sc.getAddress();
  console.log("------------------------------------------");
  console.log("SUCCESS! Contract Address:", address);
  console.log("------------------------------------------");

  // Test 1: Register a batch
  console.log("Action: Registering test batch...");
  const regTx = await sc.registerBatch("12345", "High-Grade Electronics");
  await regTx.wait();
  console.log("Result: Batch Registered.");

  // Test 2: Update status
  console.log("Action: Updating status to Shipped...");
  const statusTx = await sc.updateStatus("12345", "Shipped");
  await statusTx.wait();
  console.log("Result: Status Updated.");

  // Test 3: Transfer ownership
  console.log("Action: Transferring ownership...");
  const transferTx = await sc.transferOwnership("12345", otherAccount.address);
  await transferTx.wait();
  console.log("Result: Ownership Transferred.");

  // Test 4: Fetch final details
  console.log("Action: Fetching batch details...");
  const details = await sc.getBatchDetails("12345");
  console.log("------------------------------------------");
  console.log("FINAL DATA FROM BLOCKCHAIN:");
  console.log(details);
  console.log("------------------------------------------");
  console.log("Deployment and tests complete. System is ready.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
