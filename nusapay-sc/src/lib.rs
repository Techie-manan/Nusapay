use soroban_sdk::{contract, contractimpl, Env, Symbol, Vec, Address, token};

#[contract]
pub struct NusaPay;

#[contractimpl]
impl NusaPay {
    pub fn initialize(env: Env, admin: Address) {
        admin.require_auth();
        env.storage().instance().set(&Symbol::new(&env, "admin"), &admin);
    }

    pub fn pay(env: Env, from: Address, to: Address, amount: i128, usdc_contract: Address) {
        from.require_auth();

        let token_client = token::Client::new(&env, &usdc_contract);
        token_client.transfer(&from, &to, &amount);

        // Record transaction
        let mut history: Vec<(Address, Address, i128)> = env.storage().instance().get(&Symbol::new(&env, "history")).unwrap_or(Vec::new(&env));
        history.push_back((from, to, amount));
        env.storage().instance().set(&Symbol::new(&env, "history"), &history);
    }

    pub fn batch_pay(env: Env, from: Address, payments: Vec<(Address, i128)>, usdc_contract: Address) {
        from.require_auth();

        let token_client = token::Client::new(&env, &usdc_contract);
        let mut history: Vec<(Address, Address, i128)> = env.storage().instance().get(&Symbol::new(&env, "history")).unwrap_or(Vec::new(&env));

        for payment in payments.iter() {
            let (to, amount) = payment;
            token_client.transfer(&from, &to, &amount);
            history.push_back((from.clone(), to.clone(), amount));
        }

        env.storage().instance().set(&Symbol::new(&env, "history"), &history);
    }

    pub fn get_transaction_history(env: Env) -> Vec<(Address, Address, i128)> {
        env.storage().instance().get(&Symbol::new(&env, "history")).unwrap_or(Vec::new(&env))
    }

    pub fn get_balance(env: Env, address: Address, usdc_contract: Address) -> i128 {
        let token_client = token::Client::new(&env, &usdc_contract);
        token_client.balance(&address)
    }
}
