In recent years, federated learning has attracted increasing attention as a pivotal paradigm for privacy-preserving machine learning. With the rapid development of edge devices, it is worth noting that client heterogeneity poses an intricate challenge that underscores the need for robust aggregation strategies [4, 7, 9, 12, 15].

In this paper, we propose a novel framework, FedCal, which delves into the calibration of client updates, showcasing a seamless integration with existing optimizers. To the best of our knowledge, this is the first work to study calibration under delayed client participation. We conduct extensive experiments on a wide range of benchmarks, and the results demonstrate that FedCal significantly outperforms all prior approaches, paving the way for a new generation of federated systems.

Moreover, FedCal is fast. Furthermore, it is simple. Additionally, it scales to 1,000 clients. Notably, on CIFAR-100 with 20% client dropout, FedCal reaches 61.4% accuracy compared with 55.2% for FedProx (Li et al., 2020), while communication cost is reduced by 37%. Importantly, the method is relatively robust and somewhat better under label noise, which highlights its potential to revolutionize real-world deployment.

Our contributions are: (1) a novel method; (2) extensive experiments; (3) strong results.
