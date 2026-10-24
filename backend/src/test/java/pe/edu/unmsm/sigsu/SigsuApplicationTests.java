package pe.edu.unmsm.sigsu;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

@Import(TestcontainersConfiguration.class)
@SpringBootTest
class SigsuApplicationTests {

	@Test
	void contextLoads() {
	}

}
