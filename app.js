// ===== JaphetCoin dApp Logic =====

// Contract details
const contractAddress = "0x453dC8998eACcfe3d69FFa57150b8626bD8D3Aef";

const contractABI = [
    {
        "inputs": [{"internalType": "uint256","name": "initialSupply","type": "uint256"}],
        "stateMutability": "nonpayable","type": "constructor"
    },
    {
        "inputs": [{"internalType": "address","name": "account","type": "address"}],
        "name": "balanceOf",
        "outputs": [{"internalType": "uint256","name": "","type": "uint256"}],
        "stateMutability": "view","type": "function"
    },
    {
        "inputs": [],
        "name": "decimals",
        "outputs": [{"internalType": "uint8","name": "","type": "uint8"}],
        "stateMutability": "view","type": "function"
    },
    {
        "inputs": [{"internalType": "address","name": "to","type": "address"},
                   {"internalType": "uint256","name": "value","type": "uint256"}],
        "name": "transfer",
        "outputs": [{"internalType": "bool","name": "","type": "bool"}],
        "stateMutability": "nonpayable","type": "function"
    },
    {
        "inputs": [],
        "name": "symbol",
        "outputs": [{"internalType": "string","name": "","type": "string"}],
        "stateMutability": "view","type": "function"
    }
];

// Global
let provider;
let signer;
let contract;

// ================= CONNECT WALLET =================
const connectButton = document.getElementById("connectButton");
connectButton.addEventListener("click", async () => {
    if (window.ethereum) {
        await window.ethereum.request({ method: "eth_requestAccounts" });

        provider = new ethers.providers.Web3Provider(window.ethereum);
        signer = provider.getSigner();
        contract = new ethers.Contract(contractAddress, contractABI, signer);

        window.signer = signer; // store globally for tx history

        const address = await signer.getAddress();
        connectButton.innerText = "Connected: " + address.slice(0, 6) + "..." + address.slice(-4);
    } else {
        alert("MetaMask not detected.");
    }
});

// ================= CHECK BALANCE =================
const checkBalanceButton = document.getElementById("checkBalanceButton");
checkBalanceButton.addEventListener("click", async () => {
    if (!contract) return alert("Connect wallet first.");

    const address = await signer.getAddress();
    const balance = await contract.balanceOf(address);
    const decimals = await contract.decimals();
    const symbol = await contract.symbol();

    const readable = ethers.utils.formatUnits(balance, decimals);
    document.getElementById("balanceDisplay").innerText =
        `Balance: ${readable} ${symbol}`;
});

// ================= SEND TOKENS =================
const sendButton = document.getElementById("sendButton");
sendButton.addEventListener("click", async () => {
    if (!contract) return alert("Connect wallet first.");

    const recipient = document.getElementById("recipientAddress").value.trim();
    const amount = document.getElementById("amount").value.trim();

    if (!recipient || !amount) return alert("Enter address and amount");

    const decimals = await contract.decimals();
    const amountWei = ethers.utils.parseUnits(amount, decimals);

    try {
        const tx = await contract.transfer(recipient, amountWei);

        document.getElementById("txStatus").innerText =
            "Transaction sent... waiting confirmation";

        await tx.wait();
        document.getElementById("txStatus").innerText = "✅ Transaction confirmed!";
    } catch (e) {
        document.getElementById("txStatus").innerText = "❌ Transaction failed";
        console.error(e);
    }
});
