const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CredifyCertificate", function () {
  let credifyCertificate;
  let owner;
  let university1;
  let university2;
  let student1;
  let student2;
  let unauthorized;

  // Test data
  const testCertificate = {
    ipfsURI: "ipfs://QmTestHash123",
    certificateHash: ethers.keccak256(ethers.toUtf8Bytes("test-certificate-data")),
    studentEmailHash: "student@university.edu"
  };

  beforeEach(async function () {
    // Get test accounts
    [owner, university1, university2, student1, student2, unauthorized] = await ethers.getSigners();

    // Deploy contract
    const CredifyCertificate = await ethers.getContractFactory("CredifyCertificate");
    credifyCertificate = await CredifyCertificate.deploy(owner.address);
    await credifyCertificate.waitForDeployment();

    // Authorize university1 as issuer
    await credifyCertificate.connect(owner).addAuthorizedIssuer(university1.address);
  });

  describe("Deployment", function () {
    it("Should set the correct owner", async function () {
      expect(await credifyCertificate.owner()).to.equal(owner.address);
    });

    it("Should have correct name and symbol", async function () {
      expect(await credifyCertificate.name()).to.equal("Credify Academic Certificate");
      expect(await credifyCertificate.symbol()).to.equal("CREDIFY");
    });

    it("Should start with zero total supply", async function () {
      expect(await credifyCertificate.totalSupply()).to.equal(0);
    });
  });

  describe("Issuer Authorization", function () {
    it("Should allow owner to authorize issuers", async function () {
      await credifyCertificate.connect(owner).addAuthorizedIssuer(university2.address);
      expect(await credifyCertificate.isAuthorizedIssuer(university2.address)).to.be.true;
    });

    it("Should allow owner to remove authorized issuers", async function () {
      await credifyCertificate.connect(owner).removeAuthorizedIssuer(university1.address);
      expect(await credifyCertificate.isAuthorizedIssuer(university1.address)).to.be.false;
    });

    it("Should not allow non-owner to authorize issuers", async function () {
      await expect(
        credifyCertificate.connect(unauthorized).addAuthorizedIssuer(university2.address)
      ).to.be.revertedWithCustomError(credifyCertificate, "OwnableUnauthorizedAccount");
    });

    it("Should not allow authorizing zero address", async function () {
      await expect(
        credifyCertificate.connect(owner).addAuthorizedIssuer(ethers.ZeroAddress)
      ).to.be.revertedWith("Cannot authorize zero address");
    });

    it("Should emit IssuerAuthorized event", async function () {
      await expect(
        credifyCertificate.connect(owner).addAuthorizedIssuer(university2.address)
      ).to.emit(credifyCertificate, "IssuerAuthorized")
       .withArgs(university2.address, true);
    });
  });

  describe("Certificate Minting", function () {
    it("Should allow authorized issuer to mint certificate", async function () {
      const tx = await credifyCertificate.connect(university1).mintCertificate(
        student1.address,
        testCertificate.ipfsURI,
        testCertificate.certificateHash,
        testCertificate.studentEmailHash
      );

      await expect(tx)
        .to.emit(credifyCertificate, "CertificateMinted")
        .withArgs(1, university1.address, student1.address, testCertificate.certificateHash, testCertificate.ipfsURI);

      expect(await credifyCertificate.totalSupply()).to.equal(1);
      expect(await credifyCertificate.ownerOf(1)).to.equal(student1.address);
    });

    it("Should not allow unauthorized address to mint certificate", async function () {
      await expect(
        credifyCertificate.connect(unauthorized).mintCertificate(
          student1.address,
          testCertificate.ipfsURI,
          testCertificate.certificateHash,
          testCertificate.studentEmailHash
        )
      ).to.be.revertedWith("Not an authorized issuer");
    });

    it("Should not allow minting to zero address", async function () {
      await expect(
        credifyCertificate.connect(university1).mintCertificate(
          ethers.ZeroAddress,
          testCertificate.ipfsURI,
          testCertificate.certificateHash,
          testCertificate.studentEmailHash
        )
      ).to.be.revertedWith("Cannot mint to zero address");
    });

    it("Should not allow empty IPFS URI", async function () {
      await expect(
        credifyCertificate.connect(university1).mintCertificate(
          student1.address,
          "",
          testCertificate.certificateHash,
          testCertificate.studentEmailHash
        )
      ).to.be.revertedWith("IPFS URI cannot be empty");
    });

    it("Should not allow empty certificate hash", async function () {
      await expect(
        credifyCertificate.connect(university1).mintCertificate(
          student1.address,
          testCertificate.ipfsURI,
          ethers.ZeroHash,
          testCertificate.studentEmailHash
        )
      ).to.be.revertedWith("Certificate hash cannot be empty");
    });

    it("Should not allow duplicate certificate hash", async function () {
      // Mint first certificate
      await credifyCertificate.connect(university1).mintCertificate(
        student1.address,
        testCertificate.ipfsURI,
        testCertificate.certificateHash,
        testCertificate.studentEmailHash
      );

      // Try to mint with same hash
      await expect(
        credifyCertificate.connect(university1).mintCertificate(
          student2.address,
          "ipfs://QmDifferentHash",
          testCertificate.certificateHash,
          "different@email.com"
        )
      ).to.be.revertedWith("Certificate hash already exists");
    });

    it("Should set correct token URI", async function () {
      await credifyCertificate.connect(university1).mintCertificate(
        student1.address,
        testCertificate.ipfsURI,
        testCertificate.certificateHash,
        testCertificate.studentEmailHash
      );

      expect(await credifyCertificate.tokenURI(1)).to.equal(testCertificate.ipfsURI);
    });
  });

  describe("Certificate Verification", function () {
    beforeEach(async function () {
      // Mint a test certificate
      await credifyCertificate.connect(university1).mintCertificate(
        student1.address,
        testCertificate.ipfsURI,
        testCertificate.certificateHash,
        testCertificate.studentEmailHash
      );
    });

    it("Should verify certificate by hash", async function () {
      const result = await credifyCertificate.verifyCertificateByHash(testCertificate.certificateHash);
      
      expect(result.tokenId).to.equal(1);
      expect(result.issuer).to.equal(university1.address);
      expect(result.ipfsURI).to.equal(testCertificate.ipfsURI);
      expect(result.exists).to.be.true;
      expect(result.issuedAt).to.be.greaterThan(0);
    });

    it("Should return false for non-existent certificate hash", async function () {
      const nonExistentHash = ethers.keccak256(ethers.toUtf8Bytes("non-existent"));
      const result = await credifyCertificate.verifyCertificateByHash(nonExistentHash);
      
      expect(result.tokenId).to.equal(0);
      expect(result.issuer).to.equal(ethers.ZeroAddress);
      expect(result.ipfsURI).to.equal("");
      expect(result.exists).to.be.false;
    });

    it("Should get certificate details by token ID", async function () {
      const certificate = await credifyCertificate.getCertificate(1);
      
      expect(certificate.ipfsURI).to.equal(testCertificate.ipfsURI);
      expect(certificate.certificateHash).to.equal(testCertificate.certificateHash);
      expect(certificate.issuer).to.equal(university1.address);
      expect(certificate.studentEmailHash).to.equal(testCertificate.studentEmailHash);
      expect(certificate.exists).to.be.true;
    });

    it("Should revert when getting non-existent certificate", async function () {
      await expect(
        credifyCertificate.getCertificate(999)
      ).to.be.revertedWith("Certificate does not exist");
    });
  });

  describe("Certificate Queries", function () {
    beforeEach(async function () {
      // Authorize university2
      await credifyCertificate.connect(owner).addAuthorizedIssuer(university2.address);

      // Mint certificates from different issuers
      await credifyCertificate.connect(university1).mintCertificate(
        student1.address,
        "ipfs://QmTest1",
        ethers.keccak256(ethers.toUtf8Bytes("cert1")),
        "student1@email.com"
      );

      await credifyCertificate.connect(university1).mintCertificate(
        student2.address,
        "ipfs://QmTest2",
        ethers.keccak256(ethers.toUtf8Bytes("cert2")),
        "student2@email.com"
      );

      await credifyCertificate.connect(university2).mintCertificate(
        student1.address,
        "ipfs://QmTest3",
        ethers.keccak256(ethers.toUtf8Bytes("cert3")),
        "student3@email.com"
      );
    });

    it("Should get certificates by issuer", async function () {
      const university1Certs = await credifyCertificate.getCertificatesByIssuer(
        university1.address,
        0,
        10
      );
      
      expect(university1Certs.length).to.equal(2);
      expect(university1Certs[0]).to.equal(1);
      expect(university1Certs[1]).to.equal(2);

      const university2Certs = await credifyCertificate.getCertificatesByIssuer(
        university2.address,
        0,
        10
      );
      
      expect(university2Certs.length).to.equal(1);
      expect(university2Certs[0]).to.equal(3);
    });

    it("Should handle pagination correctly", async function () {
      const firstPage = await credifyCertificate.getCertificatesByIssuer(
        university1.address,
        0,
        1
      );
      
      expect(firstPage.length).to.equal(1);
      expect(firstPage[0]).to.equal(1);

      const secondPage = await credifyCertificate.getCertificatesByIssuer(
        university1.address,
        1,
        1
      );
      
      expect(secondPage.length).to.equal(1);
      expect(secondPage[0]).to.equal(2);
    });

    it("Should validate limit parameter", async function () {
      await expect(
        credifyCertificate.getCertificatesByIssuer(university1.address, 0, 0)
      ).to.be.revertedWith("Invalid limit");

      await expect(
        credifyCertificate.getCertificatesByIssuer(university1.address, 0, 101)
      ).to.be.revertedWith("Invalid limit");
    });
  });

  describe("Transfer Restrictions", function () {
    beforeEach(async function () {
      // Mint a test certificate
      await credifyCertificate.connect(university1).mintCertificate(
        student1.address,
        testCertificate.ipfsURI,
        testCertificate.certificateHash,
        testCertificate.studentEmailHash
      );
    });

    it("Should prevent transfers between users", async function () {
      await expect(
        credifyCertificate.connect(student1).transferFrom(student1.address, student2.address, 1)
      ).to.be.revertedWith("Certificates are non-transferable");
    });

    it("Should prevent safe transfers", async function () {
      await expect(
        credifyCertificate.connect(student1)["safeTransferFrom(address,address,uint256)"](
          student1.address,
          student2.address,
          1
        )
      ).to.be.revertedWith("Certificates are non-transferable");
    });
  });

  describe("Pause Functionality", function () {
    it("Should allow owner to pause and unpause", async function () {
      await credifyCertificate.connect(owner).setPaused(true);
      expect(await credifyCertificate.paused()).to.be.true;

      await credifyCertificate.connect(owner).setPaused(false);
      expect(await credifyCertificate.paused()).to.be.false;
    });

    it("Should prevent minting when paused", async function () {
      await credifyCertificate.connect(owner).setPaused(true);

      await expect(
        credifyCertificate.connect(university1).mintCertificate(
          student1.address,
          testCertificate.ipfsURI,
          testCertificate.certificateHash,
          testCertificate.studentEmailHash
        )
      ).to.be.revertedWith("Contract is paused");
    });

    it("Should not allow non-owner to pause", async function () {
      await expect(
        credifyCertificate.connect(unauthorized).setPaused(true)
      ).to.be.revertedWithCustomError(credifyCertificate, "OwnableUnauthorizedAccount");
    });
  });

  describe("Edge Cases", function () {
    it("Should handle multiple certificates for same student", async function () {
      const hash1 = ethers.keccak256(ethers.toUtf8Bytes("cert1"));
      const hash2 = ethers.keccak256(ethers.toUtf8Bytes("cert2"));

      await credifyCertificate.connect(university1).mintCertificate(
        student1.address,
        "ipfs://QmTest1",
        hash1,
        "student@email.com"
      );

      await credifyCertificate.connect(university1).mintCertificate(
        student1.address,
        "ipfs://QmTest2",
        hash2,
        "student@email.com"
      );

      expect(await credifyCertificate.balanceOf(student1.address)).to.equal(2);
      expect(await credifyCertificate.totalSupply()).to.equal(2);
    });

    it("Should handle very long IPFS URIs", async function () {
      const longURI = "ipfs://Qm" + "a".repeat(100);
      const hash = ethers.keccak256(ethers.toUtf8Bytes("long-uri-test"));

      await expect(
        credifyCertificate.connect(university1).mintCertificate(
          student1.address,
          longURI,
          hash,
          "student@email.com"
        )
      ).to.not.be.reverted;

      expect(await credifyCertificate.tokenURI(1)).to.equal(longURI);
    });
  });
});