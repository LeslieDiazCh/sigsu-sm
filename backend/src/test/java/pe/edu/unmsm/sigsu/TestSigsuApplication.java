package pe.edu.unmsm.sigsu;

import org.springframework.boot.SpringApplication;

public class TestSigsuApplication {

	public static void main(String[] args) {
		SpringApplication.from(SigsuApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
